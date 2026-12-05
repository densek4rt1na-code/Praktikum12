import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDateInput(date) {
  return date.toISOString().split("T")[0];
}

export default function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [tab, setTab] = useState("mine");
  const [loading, setLoading] = useState(true);

  const [bookId, setBookId] = useState("");
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const [tanggalPinjam, setTanggalPinjam] = useState(() => formatDateInput(today));
  const [tanggalKembali, setTanggalKembali] = useState(() => formatDateInput(nextWeek));

  const [submitting, setSubmitting] = useState(false);
  const [busyLoanId, setBusyLoanId] = useState(null);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [loanData, bookData] = await Promise.all([
        apiRequest("/loans"),
        apiRequest("/books"),
      ]);
      const loanList = Array.isArray(loanData) ? loanData : [];
      const bookList = Array.isArray(bookData) ? bookData : [];
      setLoans(loanList);
      setBooks(bookList);
      if (bookList.length > 0 && !bookId) {
        setBookId(String(bookList[0].id));
      }
    } catch (err) {
      setError({ status: err.status, message: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateLoan(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    setSuccessMessage(null);

    try {
      const created = await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: bookId ? Number(bookId) : "",
          tanggal_pinjam: tanggalPinjam,
          tanggal_kembali: tanggalKembali,
          status: "Dipinjam",
        }),
      });
      setLoans((prev) => [created, ...prev]);
      setSuccessMessage(
        `Peminjaman buku "${created.book?.judul || "#" + created.book_id}" berhasil dicatat.`
      );
    } catch (err) {
      setError({ status: err.status, message: err.message });
      if (err.errors) {
        setFieldErrors(err.errors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturnLoan(loan) {
    setBusyLoanId(loan.id);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoans((prev) => prev.map((item) => (item.id === loan.id ? updated : item)));
      setSuccessMessage("Status peminjaman berhasil diubah menjadi Dikembalikan.");
    } catch (err) {
      setError({ status: err.status, message: err.message });
    } finally {
      setBusyLoanId(null);
    }
  }

  async function handleDeleteLoan(loan) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;

    setBusyLoanId(loan.id);
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await apiRequest(`/loans/${loan.id}`, {
        method: "DELETE",
      });
      setLoans((prev) => prev.filter((item) => item.id !== loan.id));
      setSuccessMessage(res?.message || "Peminjaman berhasil dihapus.");
    } catch (err) {
      setError({ status: err.status, message: err.message });
    } finally {
      setBusyLoanId(null);
    }
  }

  const myLoans = useMemo(
    () => loans.filter((loan) => Number(loan.user_id) === Number(user?.id)),
    [loans, user]
  );

  const displayedLoans = tab === "mine" ? myLoans : loans;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Peminjaman</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pinjam buku, tandai pengembalian, atau hapus peminjaman milik Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="cursor-pointer self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:self-auto"
        >
          Muat Ulang
        </button>
      </div>

      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMessage}
        </div>
      )}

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

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Form Pinjam Buku</h2>
        <form
          onSubmit={handleCreateLoan}
          noValidate
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4 md:items-end"
        >
          <div className="md:col-span-2">
            <label htmlFor="book_id" className="block text-sm font-medium text-slate-700">
              Pilih Buku
            </label>
            <select
              id="book_id"
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">-- Pilih buku --</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.judul} — {book.penulis} (Stok: {book.stok})
                </option>
              ))}
            </select>
            {fieldErrors.book_id && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.book_id[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="loan_tanggal_pinjam"
              className="block text-sm font-medium text-slate-700"
            >
              Tanggal Pinjam
            </label>
            <input
              id="loan_tanggal_pinjam"
              type="date"
              value={tanggalPinjam}
              onChange={(e) => setTanggalPinjam(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            {fieldErrors.tanggal_pinjam && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.tanggal_pinjam[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="loan_tanggal_kembali"
              className="block text-sm font-medium text-slate-700"
            >
              Tanggal Kembali
            </label>
            <input
              id="loan_tanggal_kembali"
              type="date"
              value={tanggalKembali}
              onChange={(e) => setTanggalKembali(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            {fieldErrors.tanggal_kembali && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.tanggal_kembali[0]}</p>
            )}
          </div>

          <div className="md:col-span-4">
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Menyimpan..." : "Pinjam Buku"}
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("mine")}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                tab === "mine"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Peminjaman Saya ({myLoans.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("all")}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                tab === "all"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semua Peminjaman ({loans.length})
            </button>
          </div>

          {tab === "all" && (
            <p className="text-xs text-slate-500">
              Catatan: Mengubah atau menghapus peminjaman milik pengguna lain akan ditolak
              oleh Laravel (HTTP 403 Forbidden).
            </p>
          )}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Memuat data peminjaman...
          </div>
        ) : displayedLoans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            {tab === "mine"
              ? "Anda belum memiliki data peminjaman. Gunakan form di atas untuk meminjam buku."
              : "Belum ada data peminjaman."}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Buku</th>
                  <th className="px-4 py-3">Peminjam</th>
                  <th className="px-4 py-3">Tgl Pinjam</th>
                  <th className="px-4 py-3">Tgl Kembali</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedLoans.map((loan) => {
                  const isOwner = Number(loan.user_id) === Number(user?.id);
                  const isReturned = loan.status === "Dikembalikan";
                  const isBusy = busyLoanId === loan.id;

                  return (
                    <tr key={loan.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {loan.book ? (
                          <Link
                            to={`/books/${loan.book.id}`}
                            className="hover:text-blue-600 hover:underline"
                          >
                            {loan.book.judul}
                          </Link>
                        ) : (
                          <span>Buku #{loan.book_id}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-700">
                            {loan.user?.name || `User #${loan.user_id}`}
                          </span>
                          {isOwner && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              Milik Anda
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{loan.tanggal_pinjam}</td>
                      <td className="px-4 py-3 text-slate-600">{loan.tanggal_kembali}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isReturned
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          {!isReturned && (
                            <button
                              type="button"
                              onClick={() => handleReturnLoan(loan)}
                              disabled={isBusy}
                              className="cursor-pointer rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              {isBusy ? "Memproses..." : "Tandai Dikembalikan"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteLoan(loan)}
                            disabled={isBusy}
                            className="cursor-pointer rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
