import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Daftar Buku', href: '/books' },
    { title: 'Tambah Buku', href: '/books/create' },
];

export default function BookCreate() {
    const { data, setData, post, processing, errors } = useForm({
        judul: '',
        penulis: '',
        penerbit: '',
        tahun_terbit: new Date().getFullYear(),
        stok: 1,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/books');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Buku" />

            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Buku Baru</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Lengkapi informasi buku di bawah ini.
                        </p>
                    </div>
                    <Link
                        href="/books"
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-muted"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Link>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Judul Buku</label>
                        <input
                            type="text"
                            value={data.judul}
                            onChange={(e) => setData('judul', e.target.value)}
                            placeholder="Contoh: Laskar Pelangi"
                            className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                errors.judul
                                    ? 'border-red-500 focus:ring-red-500/20'
                                    : ' focus:border-primary focus:ring-primary/20'
                            }`}
                        />
                        {errors.judul && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.judul}</p>}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Penulis</label>
                        <input
                            type="text"
                            value={data.penulis}
                            onChange={(e) => setData('penulis', e.target.value)}
                            placeholder="Contoh: Andrea Hirata"
                            className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                errors.penulis
                                    ? 'border-red-500 focus:ring-red-500/20'
                                    : 'focus:border-primary focus:ring-primary/20'
                            }`}
                        />
                        {errors.penulis && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.penulis}</p>}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Penerbit</label>
                        <input
                            type="text"
                            value={data.penerbit}
                            onChange={(e) => setData('penerbit', e.target.value)}
                            placeholder="Contoh: Bentang Pustaka"
                            className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                errors.penerbit
                                    ? 'border-red-500 focus:ring-red-500/20'
                                    : 'focus:border-primary focus:ring-primary/20'
                            }`}
                        />
                        {errors.penerbit && (
                            <p className="mt-1.5 text-xs font-medium text-red-600">{errors.penerbit}</p>
                        )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Tahun Terbit</label>
                            <input
                                type="number"
                                value={data.tahun_terbit}
                                onChange={(e) => setData('tahun_terbit', Number(e.target.value))}
                                className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                    errors.tahun_terbit
                                        ? 'border-red-500 focus:ring-red-500/20'
                                        : 'focus:border-primary focus:ring-primary/20'
                                }`}
                            />
                            {errors.tahun_terbit && (
                                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.tahun_terbit}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Stok</label>
                            <input
                                type="number"
                                value={data.stok}
                                onChange={(e) => setData('stok', Number(e.target.value))}
                                className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                    errors.stok
                                        ? 'border-red-500 focus:ring-red-500/20'
                                        : 'focus:border-primary focus:ring-primary/20'
                                }`}
                            />
                            {errors.stok && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.stok}</p>}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t pt-4">
                        <Link
                            href="/books"
                            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-muted"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Buku'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

