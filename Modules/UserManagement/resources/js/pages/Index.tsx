import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Edit, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';

export interface ManagedUser {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedUsers {
    data: ManagedUser[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface Props {
    users: PaginatedUsers;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Manajemen User', href: '/users' },
];

export default function UserManagementIndex({ users }: Props) {
    const { auth, flash } = usePage<
        SharedData & {
            auth: { user?: { id: number; name: string; role: 'admin' | 'user' } };
            flash?: { success?: string | null; error?: string | null };
        }
    >().props;

    const currentUserId = auth?.user?.id;
    const deleteForm = useForm({});

    const handleDelete = (target: ManagedUser) => {
        if (target.id === currentUserId) {
            return;
        }
        if (window.confirm(`Apakah Anda yakin ingin menghapus user "${target.name}"?`)) {
            deleteForm.delete(`/users/${target.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen User" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                            <Users className="h-6 w-6 text-primary" />
                            Manajemen User
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Halaman khusus admin untuk menambah, mengubah (termasuk role), dan menghapus akun pengguna.
                        </p>
                    </div>

                    <Link
                        href="/users/create"
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah User
                    </Link>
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

                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3.5 w-14">#</th>
                                    <th className="px-4 py-3.5">Nama</th>
                                    <th className="px-4 py-3.5">Email</th>
                                    <th className="px-4 py-3.5">Role</th>
                                    <th className="px-4 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.data.map((u, idx) => {
                                    const isSelf = u.id === currentUserId;
                                    return (
                                        <tr key={u.id} className="transition hover:bg-muted/30">
                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {(users.from ?? 1) + idx}
                                            </td>
                                            <td className="px-4 py-3.5 font-medium">
                                                <span className="inline-flex items-center gap-2">
                                                    {u.name}
                                                    {isSelf && (
                                                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                                                            Akun Anda
                                                        </span>
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">{u.email}</td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                                                        u.role === 'admin'
                                                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                                >
                                                    <ShieldCheck className="h-3 w-3" />
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/users/${u.id}/edit`}
                                                        className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                        Ubah
                                                    </Link>
                                                    {!isSelf && (
                                                        <button
                                                            type="button"
                                                            disabled={deleteForm.processing}
                                                            onClick={() => handleDelete(u)}
                                                            className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Hapus
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {users.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3">
                            <p className="text-xs text-muted-foreground">
                                Menampilkan {users.from ?? 0}–{users.to ?? 0} dari {users.total} user
                            </p>
                            <div className="flex flex-wrap items-center gap-1">
                                {users.links.map((link, idx) =>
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

