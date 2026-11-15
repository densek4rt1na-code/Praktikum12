import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { ClipboardList, Edit, ExternalLink, FileText, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';

interface LoanItem {
    id: number;
    user_id: number | null;
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: 'Dipinjam' | 'Dikembalikan';
    bukti_file: string | null;
    bukti_url: string | null;
}

type ValidationErrors = Partial<
    Record<'nama_peminjam' | 'judul_buku' | 'tanggal_pinjam' | 'tanggal_kembali' | 'status' | 'bukti_file', string[]>
>;

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Peminjaman', href: '/loans' },
];

function getCsrfHeaders(sharedToken?: string): Record<string, string> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };

    const metaToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (sharedToken || metaToken) {
        headers['X-CSRF-TOKEN'] = (sharedToken || metaToken) as string;
    }

    const xsrfCookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1];

    if (xsrfCookie) {
        headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
    }

    return headers;
}

export default function LoanIndex() {
    const { csrf_token } = usePage<SharedData & { csrf_token?: string }>().props;

    const [loans, setLoans] = useState<LoanItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [submitting, setSubmitting] = useState<boolean>(false);

    // State pesan berhasil / gagal
    const [flashMessage, setFlashMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // State modal & form
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingLoan, setEditingLoan] = useState<LoanItem | null>(null);

    const [namaPeminjam, setNamaPeminjam] = useState<string>('');
    const [judulBuku, setJudulBuku] = useState<string>('');
    const [tanggalPinjam, setTanggalPinjam] = useState<string>('');
    const [tanggalKembali, setTanggalKembali] = useState<string>('');
    const [status, setStatus] = useState<'Dipinjam' | 'Dikembalikan'>('Dipinjam');
    const [buktiFile, setBuktiFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<ValidationErrors>({});

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const showBanner = (text: string, type: 'success' | 'error' = 'success') => {
        setFlashMessage({ type, text });
    };

    // 1. TAMPIL DATA (GET /loans/list via fetch)
    const fetchLoans = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/loans/list', {
                method: 'GET',
                headers: getCsrfHeaders(csrf_token),
                credentials: 'same-origin',
            });
            const json = await res.json();
            setLoans(json.data ?? []);
        } catch {
            showBanner('Gagal memuat data peminjaman.', 'error');
        } finally {
            setLoading(false);
        }
    }, [csrf_token]);

    useEffect(() => {
        fetchLoans();
    }, [fetchLoans]);

    const openCreateModal = () => {
        setEditingLoan(null);
        setNamaPeminjam('');
        setJudulBuku('');
        setTanggalPinjam('');
        setTanggalKembali('');
        setStatus('Dipinjam');
        setBuktiFile(null);
        setErrors({});
        if (fileInputRef.current) fileInputRef.current.value = '';
        setIsModalOpen(true);
    };

    const openEditModal = (loan: LoanItem) => {
        setEditingLoan(loan);
        setNamaPeminjam(loan.nama_peminjam);
        setJudulBuku(loan.judul_buku);
        setTanggalPinjam(loan.tanggal_pinjam);
        setTanggalKembali(loan.tanggal_kembali);
        setStatus(loan.status);
        setBuktiFile(null);
        setErrors({});
        if (fileInputRef.current) fileInputRef.current.value = '';
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingLoan(null);
        setErrors({});
    };

    // 2. TAMBAH & UBAH DATA (POST /loans atau POST /loans/{id} + _method=PUT via fetch)
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);

        const formData = new FormData();
        formData.append('nama_peminjam', namaPeminjam);
        formData.append('judul_buku', judulBuku);
        formData.append('tanggal_pinjam', tanggalPinjam);
        formData.append('tanggal_kembali', tanggalKembali);
        formData.append('status', status);

        if (buktiFile) {
            formData.append('bukti_file', buktiFile);
        }

        const url = editingLoan ? `/loans/${editingLoan.id}` : '/loans';
        if (editingLoan) {
            // Method spoofing agar multipart/form-data (upload file) terbaca oleh Laravel pada request PUT
            formData.append('_method', 'PUT');
        }

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: getCsrfHeaders(csrf_token),
                credentials: 'same-origin',
                body: formData,
            });

            const json = await res.json();

            if (res.status === 422) {
                // Tampilkan pesan error 422 dari Form Request di bawah setiap input
                setErrors(json.errors ?? {});
                return;
            }

            if (res.ok) {
                closeModal();
                showBanner(json.message || 'Data peminjaman berhasil disimpan.', 'success');
                await fetchLoans();
            } else {
                showBanner(json.message || 'Terjadi kesalahan saat menyimpan data.', 'error');
            }
        } catch {
            showBanner('Gagal menghubungi server.', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // 3. HAPUS DATA (DELETE /loans/{id} via fetch)
    const handleDelete = async (loan: LoanItem) => {
        if (!window.confirm(`Hapus data peminjaman "${loan.nama_peminjam} - ${loan.judul_buku}"?`)) {
            return;
        }

        try {
            const res = await fetch(`/loans/${loan.id}`, {
                method: 'DELETE',
                headers: getCsrfHeaders(csrf_token),
                credentials: 'same-origin',
            });

            const json = await res.json();

            if (res.ok) {
                showBanner(json.message || 'Data peminjaman berhasil dihapus.', 'success');
                await fetchLoans();
            } else {
                showBanner(json.message || 'Gagal menghapus data peminjaman.', 'error');
            }
        } catch {
            showBanner('Gagal menghubungi server.', 'error');
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Peminjaman Buku" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                            <ClipboardList className="h-6 w-6 text-primary" />
                            Peminjaman Buku
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Catat dan kelola data peminjaman buku beserta upload bukti peminjaman (jpg/png/pdf maks 2 MB).
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={fetchLoans}
                            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-muted"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            Muat Ulang
                        </button>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Peminjaman
                        </button>
                    </div>
                </div>

                {/* Pesan Berhasil / Error */}
                {flashMessage && (
                    <div
                        className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium ${
                            flashMessage.type === 'success'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300'
                        }`}
                    >
                        <span>{flashMessage.text}</span>
                        <button
                            type="button"
                            onClick={() => setFlashMessage(null)}
                            className="rounded p-1 hover:bg-black/5"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Tabel Peminjaman */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3.5 w-12">#</th>
                                    <th className="px-4 py-3.5">Nama Peminjam</th>
                                    <th className="px-4 py-3.5">Judul Buku</th>
                                    <th className="px-4 py-3.5">Tgl Pinjam</th>
                                    <th className="px-4 py-3.5">Tgl Kembali</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5">Bukti Peminjaman</th>
                                    <th className="px-4 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {loading ? (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                                            Memuat data peminjaman...
                                        </td>
                                    </tr>
                                ) : loans.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                                            Belum ada data peminjaman.
                                        </td>
                                    </tr>
                                ) : (
                                    loans.map((loan, index) => (
                                        <tr key={loan.id} className="transition hover:bg-muted/30">
                                            <td className="px-4 py-3.5 text-muted-foreground">{index + 1}</td>
                                            <td className="px-4 py-3.5 font-medium">{loan.nama_peminjam}</td>
                                            <td className="px-4 py-3.5">{loan.judul_buku}</td>
                                            <td className="px-4 py-3.5">{loan.tanggal_pinjam}</td>
                                            <td className="px-4 py-3.5">{loan.tanggal_kembali}</td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        loan.status === 'Dikembalikan'
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                                    }`}
                                                >
                                                    {loan.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {loan.bukti_url ? (
                                                    <a
                                                        href={loan.bukti_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                                                    >
                                                        <FileText className="h-3.5 w-3.5" />
                                                        Lihat Bukti
                                                        <ExternalLink className="h-3 w-3" />
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(loan)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                        Ubah
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(loan)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal Form Tambah / Ubah Peminjaman (AJAX) */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="w-full max-w-lg rounded-xl border bg-card p-6 text-card-foreground shadow-xl">
                            <div className="mb-4 flex items-center justify-between border-b pb-3">
                                <h2 className="text-lg font-bold">
                                    {editingLoan ? 'Ubah Data Peminjaman' : 'Tambah Data Peminjaman'}
                                </h2>
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} noValidate encType="multipart/form-data" className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Nama Peminjam</label>
                                    <input
                                        type="text"
                                        value={namaPeminjam}
                                        onChange={(e) => setNamaPeminjam(e.target.value)}
                                        placeholder="Masukkan nama peminjam"
                                        className={`w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 ${
                                            errors.nama_peminjam
                                                ? 'border-red-500 focus:ring-red-500/20'
                                                : 'focus:border-primary focus:ring-primary/20'
                                        }`}
                                    />
                                    {errors.nama_peminjam && (
                                        <p className="mt-1 text-xs font-medium text-red-600">
                                            {errors.nama_peminjam[0]}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">Judul Buku</label>
                                    <input
                                        type="text"
                                        value={judulBuku}
                                        onChange={(e) => setJudulBuku(e.target.value)}
                                        placeholder="Masukkan judul buku yang dipinjam"
                                        className={`w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 ${
                                            errors.judul_buku
                                                ? 'border-red-500 focus:ring-red-500/20'
                                                : 'focus:border-primary focus:ring-primary/20'
                                        }`}
                                    />
                                    {errors.judul_buku && (
                                        <p className="mt-1 text-xs font-medium text-red-600">
                                            {errors.judul_buku[0]}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-sm font-medium">Tanggal Pinjam</label>
                                        <input
                                            type="date"
                                            value={tanggalPinjam}
                                            onChange={(e) => setTanggalPinjam(e.target.value)}
                                            className={`w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 ${
                                                errors.tanggal_pinjam
                                                    ? 'border-red-500 focus:ring-red-500/20'
                                                    : 'focus:border-primary focus:ring-primary/20'
                                            }`}
                                        />
                                        {errors.tanggal_pinjam && (
                                            <p className="mt-1 text-xs font-medium text-red-600">
                                                {errors.tanggal_pinjam[0]}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium">Tanggal Kembali</label>
                                        <input
                                            type="date"
                                            value={tanggalKembali}
                                            onChange={(e) => setTanggalKembali(e.target.value)}
                                            className={`w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 ${
                                                errors.tanggal_kembali
                                                    ? 'border-red-500 focus:ring-red-500/20'
                                                    : 'focus:border-primary focus:ring-primary/20'
                                            }`}
                                        />
                                        {errors.tanggal_kembali && (
                                            <p className="mt-1 text-xs font-medium text-red-600">
                                                {errors.tanggal_kembali[0]}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">Status Peminjaman</label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as 'Dipinjam' | 'Dikembalikan')}
                                        className={`w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 ${
                                            errors.status
                                                ? 'border-red-500 focus:ring-red-500/20'
                                                : 'focus:border-primary focus:ring-primary/20'
                                        }`}
                                    >
                                        <option value="Dipinjam">Dipinjam</option>
                                        <option value="Dikembalikan">Dikembalikan</option>
                                    </select>
                                    {errors.status && (
                                        <p className="mt-1 text-xs font-medium text-red-600">{errors.status[0]}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Bukti Peminjaman (jpg/png/pdf, maks 2 MB)
                                    </label>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => setBuktiFile(e.target.files?.[0] ?? null)}
                                        className={`w-full rounded-lg border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary ${
                                            errors.bukti_file ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {errors.bukti_file && (
                                        <p className="mt-1 text-xs font-medium text-red-600">
                                            {errors.bukti_file[0]}
                                        </p>
                                    )}
                                    {editingLoan?.bukti_url && (
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            Berkas saat ini:{' '}
                                            <a
                                                href={editingLoan.bukti_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="font-medium text-primary underline"
                                            >
                                                Lihat berkas ({editingLoan.bukti_file})
                                            </a>{' '}
                                            — pilih file baru jika ingin mengganti.
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-end gap-3 border-t pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-muted"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-50"
                                    >
                                        <Save className="h-4 w-4" />
                                        {submitting ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

