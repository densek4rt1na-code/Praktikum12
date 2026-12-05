import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-6xl font-extrabold text-blue-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 text-sm text-slate-500">
        Alamat yang Anda buka tidak tersedia di aplikasi SiPustaka.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        Kembali ke Daftar Buku
      </Link>
    </div>
  );
}
