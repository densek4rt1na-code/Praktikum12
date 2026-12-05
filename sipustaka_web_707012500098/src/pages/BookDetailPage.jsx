import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_BASE, apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDateInput(date) {
  return date.toISOString().split("T")[0];
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const [tanggalPinjam, setTanggalPinjam] = useState(() => formatDateInput(today));
  const [tanggalKembali, setTanggalKembali] = useState(() => formatDateInput(nextWeek));
  const [borrowing, setBorrowing] = useState(false);
  const [loanError, setLoanError] = useState(null);
  const [loanSuccess, setLoanSuccess] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchBook() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest(`/books/${id}`);
        if (active) setBook(data);
      } catch (err) {
        if (active) setError({ status: err.status, message: err.message });
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchBook();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!book || !window.confirm(`Hapus buku "${book.judul}" beserta sampulnya?`)) {
      return;
    }

    setDeleting(true);
    setError(null);
    try {
      await apiRequest(`/books/${book.id}`, { method: "DELETE" });
      navigate("/", { replace: true });
    } catch (err) {
      setError({ status: err.status, message: err.message });
      setDeleting(false);
    }
  }

  async function handleBorrow(e) {
    e.preventDefault();
    setBorrowing(true);
    setLoanError(null);
    setLoanSuccess(null);

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: book.id,
          tanggal_pinjam: tanggalPinjam,
          tanggal_kembali: tanggalKembali,
          status: "Dipinjam",
        }),
      });
      setLoanSuccess("Buku berhasil dipinjam! Lihat di halaman Peminjaman.");
    } catch (err) {
      setLoanError({ status: err.status, message: err.message });
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Memuat detail buku...
      </div>
    );
  }

  if (error && !book) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error.status > 0 && (
            <span className="mr-2 inline-block rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800">
              HTTP {error.status}
            </span>
          )}
          <span>{error.message}</span>
        </div>
        <Link
          to="/"
          className="inline-block rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Kembali ke Daftar Buku
        </Link>
      </div>
    );
  }

  const coverSrc = book?.cover_url
    ? `${API_BASE}/books/${book.id}/cover?v=${encodeURIComponent(book.updated_at || "")}`
    : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        ← Kembali ke Daftar Buku
      </Link>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error.status > 0 && (
            <span className="mr-2 inline-block rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800">
              HTTP {error.status}
            </span>
          )}
          <span>{error.message}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid md:grid-cols-3">
        <div className="bg-slate-100 md:col-span-1">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt={`Sampul ${book.judul}`}
              className="h-72 w-full object-cover md:h-full"
            />
          ) : (
            <div className="flex h-72 w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 md:h-full">
              <span className="text-4xl font-bold">SP</span>
              <span className="mt-2 text-xs">Belum ada sampul</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 md:col-span-2">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{book.judul}</h1>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  book.stok > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                Stok tersedia: {book.stok}
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs font-medium text-slate-500">Penulis</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{book.penulis}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs font-medium text-slate-500">Penerbit</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{book.penerbit}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs font-medium text-slate-500">Tahun Terbit</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{book.tahun_terbit}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs font-medium text-slate-500">ID Buku</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">#{book.id}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={`/books/${book.id}/edit`}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
                >
                  Ubah Buku
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? "Menghapus..." : "Hapus Buku"}
                </button>
              </>
            ) : (
              <p className="text-sm text-slate-500">
                <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                  Login
                </Link>{" "}
                untuk meminjam, mengubah, atau menghapus buku ini.
              </p>
            )}
          </div>
        </div>
      </div>

      {isAuthenticated && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Pinjam Buku Ini</h2>
          <p className="mt-1 text-sm text-slate-500">
            Tentukan tanggal pinjam dan tanggal kembali untuk mencatat peminjaman baru.
          </p>

          {loanSuccess && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <span>{loanSuccess}</span>
              <Link to="/loans" className="font-semibold underline">
                Buka Peminjaman →
              </Link>
            </div>
          )}

          {loanError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {loanError.status > 0 && (
                <span className="mr-2 inline-block rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800">
                  HTTP {loanError.status}
                </span>
              )}
              <span>{loanError.message}</span>
            </div>
          )}

          <form
            onSubmit={handleBorrow}
            noValidate
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
          >
            <div>
              <label
                htmlFor="tanggal_pinjam"
                className="block text-sm font-medium text-slate-700"
              >
                Tanggal Pinjam
              </label>
              <input
                id="tanggal_pinjam"
                type="date"
                value={tanggalPinjam}
                onChange={(e) => setTanggalPinjam(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label
                htmlFor="tanggal_kembali"
                className="block text-sm font-medium text-slate-700"
              >
                Tanggal Kembali
              </label>
              <input
                id="tanggal_kembali"
                type="date"
                value={tanggalKembali}
                onChange={(e) => setTanggalKembali(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <button
              type="submit"
              disabled={borrowing}
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {borrowing ? "Memproses..." : "Pinjam Buku"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
