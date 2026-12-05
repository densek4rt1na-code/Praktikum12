import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function getCoverSrc(book) {
  if (!book?.cover_url) return null;
  const version = book.updated_at ? `?v=${encodeURIComponent(book.updated_at)}` : "";
  return `${API_BASE}/books/${book.id}/cover${version}`;
}

export default function BooksPage() {
  const { isAuthenticated } = useAuth();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function fetchBooks() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest("/books");
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError({ status: err.status, message: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBooks();
  }, []);

  async function handleDelete(book) {
    if (!window.confirm(`Hapus buku "${book.judul}" beserta sampulnya?`)) {
      return;
    }

    setDeletingId(book.id);
    setError(null);
    setActionMessage(null);
    try {
      const res = await apiRequest(`/books/${book.id}`, { method: "DELETE" });
      setBooks((prev) => prev.filter((item) => item.id !== book.id));
      setActionMessage(res?.message || "Buku berhasil dihapus.");
    } catch (err) {
      setError({ status: err.status, message: err.message });
    } finally {
      setDeletingId(null);
    }
  }

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.judul?.toLowerCase().includes(q) ||
        b.penulis?.toLowerCase().includes(q) ||
        b.penerbit?.toLowerCase().includes(q)
    );
  }, [books, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Katalog Buku SiPustaka</h1>
          <p className="mt-1 text-sm text-slate-500">
            Jelajahi koleksi buku perpustakaan.{" "}
            {!isAuthenticated && "Login untuk menambah, mengubah, menghapus, atau meminjam buku."}
          </p>
        </div>

        {isAuthenticated && (
          <Link
            to="/books/new"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Tambah Buku
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul, penulis, atau penerbit..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="button"
          onClick={fetchBooks}
          className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Muat Ulang
        </button>
      </div>

      {actionMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center">
          <div>
            {error.status > 0 && (
              <span className="mr-2 inline-block rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800">
                HTTP {error.status}
              </span>
            )}
            <span>{error.message}</span>
          </div>
          <button
            type="button"
            onClick={fetchBooks}
            className="cursor-pointer self-start rounded-lg border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 sm:self-auto"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="h-40 rounded-xl bg-slate-200" />
              <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-medium text-slate-700">
            {books.length === 0 ? "Belum ada data buku." : "Buku yang dicari tidak ditemukan."}
          </p>
          {isAuthenticated && books.length === 0 && (
            <Link
              to="/books/new"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Tambah Buku Pertama
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const coverSrc = getCoverSrc(book);
            return (
              <article
                key={book.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <Link to={`/books/${book.id}`} className="block bg-slate-100">
                  {coverSrc ? (
                    <img
                      src={coverSrc}
                      alt={`Sampul ${book.judul}`}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-48 w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
                      <span className="text-3xl font-bold">SP</span>
                      <span className="mt-1 text-xs">Tanpa Sampul</span>
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/books/${book.id}`}
                      className="line-clamp-2 text-base font-bold text-slate-900 hover:text-blue-600"
                    >
                      {book.judul}
                    </Link>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        book.stok > 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      Stok: {book.stok}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-slate-600">{book.penulis}</p>
                  <p className="text-xs text-slate-500">
                    {book.penerbit} • {book.tahun_terbit}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <Link
                      to={`/books/${book.id}`}
                      className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                      Detail
                    </Link>

                    {isAuthenticated && (
                      <>
                        <Link
                          to={`/books/${book.id}/edit`}
                          className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                        >
                          Ubah
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(book)}
                          disabled={deletingId === book.id}
                          className="cursor-pointer rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          {deletingId === book.id ? "Menghapus..." : "Hapus"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
