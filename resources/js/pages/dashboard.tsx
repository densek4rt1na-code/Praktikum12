import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpen, ClipboardList, ShieldCheck, Users } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, SharedData } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard() {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-6">
                <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">
                                Selamat Datang di SiPustaka, {user?.name}!
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Sistem Informasi Perpustakaan Kampus berbasis Laravel React Starter Kit &amp; HMVC
                            </p>
                        </div>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                                isAdmin
                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                            }`}
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Role: {user?.role}
                        </span>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Link
                        href="/books"
                        className="group rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition hover:border-primary hover:shadow-md"
                    >
                        <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <h2 className="text-lg font-semibold group-hover:text-primary">Modul Buku</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isAdmin
                                ? 'Kelola katalog buku perpustakaan lengkap dengan fitur pencarian dan pagination.'
                                : 'Lihat katalog buku perpustakaan lengkap dengan fitur pencarian dan pagination.'}
                        </p>
                    </Link>

                    <Link
                        href="/loans"
                        className="group rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition hover:border-primary hover:shadow-md"
                    >
                        <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                            <ClipboardList className="h-6 w-6" />
                        </div>
                        <h2 className="text-lg font-semibold group-hover:text-primary">Modul Peminjaman</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Catat dan kelola data peminjaman buku beserta upload bukti peminjaman (jpg/png/pdf maks 2 MB).
                        </p>
                    </Link>

                    {isAdmin && (
                        <Link
                            href="/users"
                            className="group rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition hover:border-primary hover:shadow-md"
                        >
                            <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                                <Users className="h-6 w-6" />
                            </div>
                            <h2 className="text-lg font-semibold group-hover:text-primary">Manajemen User</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Kelola akun petugas (admin) dan anggota (user) dengan proteksi penghapusan dan penurunan role diri sendiri.
                            </p>
                        </Link>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
