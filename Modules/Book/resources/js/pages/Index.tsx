import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { BookOpen, Edit, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent } from 'react';

export interface BookItem {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    stok: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedBooks {
    data: BookItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

interface Props {
    books: PaginatedBooks;
    filters: {
        q: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Daftar Buku', href: '/books' },
];

export default function BookIndex({ books, filters }: Props) {
    const { auth, flash } = usePage<
        SharedData & {
            auth: { user?: { id: number; name: string; role: 'admin' | 'user' } };
            flash?: { success?: string | null; error?: string | null };
        }
    >().props;

    const isAdmin = auth?.user?.role === 'admin';

    // Form pencarian menggunakan useForm()
    const searchForm = useForm({
        q: filters.q || '',
    });

    // Form hapus menggunakan useForm()
    const deleteForm = useForm({});

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        searchForm.get('/books', {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        searchForm.setData('q', '');
        router.get('/books');
    };

    const handleDelete = (book: BookItem) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus buku "${book.judul}"?`)) {
            deleteForm.delete(`/books/${book.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar Buku" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                            <BookOpen className="h-6 w-6 text-primary" />
                            Daftar Buku Perpustakaan
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isAdmin
                                ? 'Kelola data koleksi buku perpustakaan kampus.'
                                : 'Jelajahi koleksi buku yang tersedia di perpustakaan kampus.'}
                        </p>
                    </div>

                    {isAdmin && (
                        <Link
                            href="/books/create"
                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Buku
                        </Link>
                    )}
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}

                {flash?.error && (
                    <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                        {flash.error}
                    </div>
                )}

                {/* Form Pencarian */}
                <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[260px] max-w-md">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            value={searchForm.data.q}
                            onChange={(e) => searchForm.setData('q', e.target.value)}
                            placeholder="Cari judul, penulis, atau penerbit..."
                            className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={searchForm.processing}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition hover:bg-secondary/80"
                    >
                        <Search className="h-4 w-4" />
                        Cari
                    </button>
                    {filters.q !== '' && (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted"
                        >
                            <X className="h-4 w-4" />
                            Reset
                        </button>
                    )}
                </form>

                {/* Tabel Buku */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3.5 w-14">#</th>
                                    <th className="px-4 py-3.5">Judul Buku</th>
                                    <th className="px-4 py-3.5">Penulis</th>
                                    <th className="px-4 py-3.5">Penerbit</th>
                                    <th className="px-4 py-3.5 text-center">Tahun Terbit</th>
                                    <th className="px-4 py-3.5 text-center">Stok</th>
                                    {isAdmin && <th className="px-4 py-3.5 text-right">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {books.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={isAdmin ? 7 : 6}
                                            className="px-4 py-8 text-center text-muted-foreground"
                                        >
                                            Data buku tidak ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    books.data.map((book, idx) => (
                                        <tr key={book.id} className="transition hover:bg-muted/30">
                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {(books.from ?? 1) + idx}
                                            </td>
                                            <td className="px-4 py-3.5 font-medium">{book.judul}</td>
                                            <td className="px-4 py-3.5">{book.penulis}</td>
                                            <td className="px-4 py-3.5">{book.penerbit}</td>
                                            <td className="px-4 py-3.5 text-center">{book.tahun_terbit}</td>
                                            <td className="px-4 py-3.5 text-center">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        book.stok > 0
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                                                    }`}
                                                >
                                                    {book.stok} eks
                                                </span>
                                            </td>
                                            {isAdmin && (
                                                <td className="px-4 py-3.5 text-right">
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        <Link
                                                            href={`/books/${book.id}/edit`}
                                                            className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                                                        >
                                                            <Edit className="h-3.5 w-3.5" />
                                                            Ubah
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            disabled={deleteForm.processing}
                                                            onClick={() => handleDelete(book)}
                                                            className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {books.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3">
                            <p className="text-xs text-muted-foreground">
                                Menampilkan {books.from ?? 0}–{books.to ?? 0} dari {books.total} buku
                            </p>
                            <div className="flex flex-wrap items-center gap-1">
                                {books.links.map((link, idx) =>
                                    link.url ? (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                                                link.active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'border bg-background hover:bg-muted'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span
                                            key={idx}
                                            className="rounded-md border px-3 py-1.5 text-xs text-muted-foreground opacity-50"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

