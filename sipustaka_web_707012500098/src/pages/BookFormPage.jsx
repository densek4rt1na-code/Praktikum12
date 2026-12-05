import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_BASE, apiRequest } from "../api/client";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png"];
const MAX_COVER_BYTES = 2 * 1024 * 1024; // 2 MB

export default function BookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [judul, setJudul] = useState("");
  const [penulis, setPenulis] = useState("");
  const [penerbit, setPenerbit] = useState("");
  const [tahunTerbit, setTahunTerbit] = useState(String(new Date().getFullYear()));
  const [stok, setStok] = useState("1");

  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);

  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;

    let active = true;
    async function loadBook() {
      setLoadingInitial(true);
      setError(null);
      try {
        const book = await apiRequest(`/books/${id}`);
        if (!active) return;
        setJudul(book.judul ?? "");
        setPenulis(book.penulis ?? "");
        setPenerbit(book.penerbit ?? "");
        setTahunTerbit(String(book.tahun_terbit ?? ""));
        setStok(String(book.stok ?? ""));
        if (book.cover_url) {
          setExistingCoverUrl(
            `${API_BASE}/books/${book.id}/cover?v=${encodeURIComponent(book.updated_at || "")}`
          );
        } else {
          setExistingCoverUrl(null);
        }
      } catch (err) {
        if (active) setError({ status: err.status, message: err.message });
      } finally {
        if (active) setLoadingInitial(false);
      }
    }

    loadBook();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  useEffect(() => {
    if (!coverFile) {
      setPreviewUrl(null);
      return;
    }

    if (!coverFile.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(coverFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [coverFile]);

  function handleFileChange(e) {
    const file = e.target.files?.[0] || null;
    setCoverFile(file);
    if (file) {
      setRemoveCover(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const formData = new FormData();
      formData.append("judul", judul);
      formData.append("penulis", penulis);
      formData.append("penerbit", penerbit);
      formData.append("tahun_terbit", tahunTerbit);
      formData.append("stok", stok);

      if (coverFile) {
        formData.append("cover", coverFile);
      }

      if (isEdit) {
        formData.append("_method", "PATCH");
        if (removeCover && !coverFile) {
          formData.append("remove_cover", "1");
        }
      }

      const path = isEdit ? `/books/${id}` : "/books";
      const saved = await apiRequest(path, {
        method: "POST",
        body: formData,
      });

      navigate(`/books/${saved.id}`, { replace: true });
    } catch (err) {
      setError({ status: err.status, message: err.message });
      if (err.errors) {
        setFieldErrors(err.errors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingInitial) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Memuat data buku...
      </div>
    );
  }

  const displayedPreview = previewUrl || (!removeCover ? existingCoverUrl : null);
  const coverWarning = coverFile
    ? !ALLOWED_IMAGE_TYPES.includes(coverFile.type)
      ? `File "${coverFile.name}" bukan JPG/JPEG/PNG — kirim untuk menguji validasi 422 server.`
      : coverFile.size > MAX_COVER_BYTES
      ? `Ukuran file ${(coverFile.size / (1024 * 1024)).toFixed(2)} MB melebihi 2 MB — kirim untuk menguji validasi 422 server.`
      : null
    : null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        ← Kembali
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? "Ubah Data Buku" : "Tambah Buku Baru"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEdit
            ? "Perubahan dikirim melalui FormData dengan POST + _method=PATCH."
            : "Lengkapi informasi buku dan pilih sampul (opsional)."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error.status > 0 && (
              <span className="mr-2 inline-block rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800">
                HTTP {error.status}
              </span>
            )}
            <span>{error.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="judul" className="block text-sm font-medium text-slate-700">
              Judul Buku
            </label>
            <input
              id="judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Pemrograman Web Modern"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            {fieldErrors.judul && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.judul[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="penulis" className="block text-sm font-medium text-slate-700">
                Penulis
              </label>
              <input
                id="penulis"
                type="text"
                value={penulis}
                onChange={(e) => setPenulis(e.target.value)}
                placeholder="Nama penulis"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {fieldErrors.penulis && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.penulis[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="penerbit" className="block text-sm font-medium text-slate-700">
                Penerbit
              </label>
              <input
                id="penerbit"
                type="text"
                value={penerbit}
                onChange={(e) => setPenerbit(e.target.value)}
                placeholder="Nama penerbit"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {fieldErrors.penerbit && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.penerbit[0]}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tahun_terbit"
                className="block text-sm font-medium text-slate-700"
              >
                Tahun Terbit
              </label>
              <input
                id="tahun_terbit"
                type="text"
                inputMode="numeric"
                value={tahunTerbit}
                onChange={(e) => setTahunTerbit(e.target.value)}
                placeholder="2025"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {fieldErrors.tahun_terbit && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.tahun_terbit[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="stok" className="block text-sm font-medium text-slate-700">
                Stok
              </label>
              <input
                id="stok"
                type="text"
                inputMode="numeric"
                value={stok}
                onChange={(e) => setStok(e.target.value)}
                placeholder="5"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {fieldErrors.stok && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.stok[0]}</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label htmlFor="cover" className="block text-sm font-medium text-slate-700">
              Sampul Buku (JPG, JPEG, PNG — Maks. 2 MB)
            </label>
            <input
              id="cover"
              type="file"
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
            />

            {coverFile && (
              <p className="mt-2 text-xs text-slate-600">
                File dipilih: <span className="font-medium">{coverFile.name}</span> (
                {(coverFile.size / 1024).toFixed(1)} KB)
              </p>
            )}

            {coverWarning && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {coverWarning}
              </p>
            )}

            {fieldErrors.cover && (
              <p className="mt-2 text-xs font-medium text-red-600">
                {fieldErrors.cover[0]}
              </p>
            )}

            {displayedPreview && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-slate-500">
                  {previewUrl ? "Pratinjau Sampul Baru:" : "Sampul Saat Ini:"}
                </p>
                <img
                  src={displayedPreview}
                  alt="Pratinjau sampul buku"
                  className="h-48 w-36 rounded-xl border border-slate-200 object-cover shadow-sm"
                />
              </div>
            )}

            {isEdit && existingCoverUrl && !coverFile && (
              <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={removeCover}
                  onChange={(e) => setRemoveCover(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Hapus sampul saat ini</span>
              </label>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to={isEdit ? `/books/${id}` : "/"}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Menyimpan..."
                : isEdit
                ? "Simpan Perubahan"
                : "Tambah Buku"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
