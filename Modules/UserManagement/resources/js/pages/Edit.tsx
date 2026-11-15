import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEvent } from 'react';
import { type ManagedUser } from './Index';

interface Props {
    user: ManagedUser;
}

export default function UserManagementEdit({ user }: Props) {
    const { auth } = usePage<
        SharedData & {
            auth: { user?: { id: number; name: string; role: 'admin' | 'user' } };
        }
    >().props;

    const isSelf = auth?.user?.id === user.id;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Manajemen User', href: '/users' },
        { title: 'Ubah User', href: `/users/${user.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.role,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/users/${user.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Ubah User - ${user.name}`} />

            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Ubah Data User</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Perbarui profil, password, atau peran pengguna.
                        </p>
                    </div>
                    <Link
                        href="/users"
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-muted"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Link>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Nama Lengkap</label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                errors.name
                                    ? 'border-red-500 focus:ring-red-500/20'
                                    : 'focus:border-primary focus:ring-primary/20'
                            }`}
                        />
                        {errors.name && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p>}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Email</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                errors.email
                                    ? 'border-red-500 focus:ring-red-500/20'
                                    : 'focus:border-primary focus:ring-primary/20'
                            }`}
                        />
                        {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Role</label>
                        <select
                            value={data.role}
                            disabled={isSelf}
                            onChange={(e) => setData('role', e.target.value as 'admin' | 'user')}
                            className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                                errors.role
                                    ? 'border-red-500 focus:ring-red-500/20'
                                    : 'focus:border-primary focus:ring-primary/20'
                            }`}
                        >
                            <option value="user">user (Anggota)</option>
                            <option value="admin">admin (Petugas)</option>
                        </select>
                        {isSelf && (
                            <p className="mt-1.5 text-xs text-muted-foreground">
                                Anda tidak dapat menurunkan role akun Anda sendiri.
                            </p>
                        )}
                        {errors.role && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.role}</p>}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium">
                                Password Baru <span className="text-xs text-muted-foreground">(opsional)</span>
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Kosongkan jika tidak diubah"
                                className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:ring-2 ${
                                    errors.password
                                        ? 'border-red-500 focus:ring-red-500/20'
                                        : 'focus:border-primary focus:ring-primary/20'
                                }`}
                            />
                            {errors.password && (
                                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Konfirmasi Password Baru</label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="Ulangi password baru"
                                className="w-full rounded-lg border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t pt-4">
                        <Link
                            href="/users"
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
                            {processing ? 'Menyimpan...' : 'Perbarui User'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

