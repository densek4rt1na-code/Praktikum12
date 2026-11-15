<?php

namespace Modules\Loan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Loan\Http\Requests\LoanRequest;
use Modules\Loan\Models\Loan;

class LoanController extends Controller
{
    /**
     * Halaman shell React - seluruh operasi data (tampil, tambah, ubah, hapus)
     * dipanggil melalui fetch() tanpa berpindah halaman.
     */
    public function index(): Response
    {
        return Inertia::render('Loan/Index');
    }

    /**
     * JSON: seluruh data peminjaman (dipanggil via Fetch/XHR).
     */
    public function list(): JsonResponse
    {
        return response()->json([
            'data' => Loan::orderByDesc('id')->get(),
        ]);
    }

    public function store(LoanRequest $request): JsonResponse
    {
        $data = $request->safe()->except('bukti_file');
        $data['user_id'] = $request->user()?->id ?? auth()->id();

        if ($request->hasFile('bukti_file')) {
            $data['bukti_file'] = $request->file('bukti_file')->store('bukti', 'public');
        }

        $loan = Loan::create($data);

        return response()->json([
            'message' => 'Data peminjaman berhasil ditambahkan.',
            'data' => $loan->fresh(),
        ], 201);
    }

    public function show(Loan $loan): JsonResponse
    {
        return response()->json([
            'data' => $loan,
        ]);
    }

    public function update(LoanRequest $request, Loan $loan): JsonResponse
    {
        $data = $request->safe()->except('bukti_file');

        if ($request->hasFile('bukti_file')) {
            // Hapus file bukti lama dari storage saat diganti
            if ($loan->bukti_file) {
                Storage::disk('public')->delete($loan->bukti_file);
            }
            $data['bukti_file'] = $request->file('bukti_file')->store('bukti', 'public');
        }

        $loan->update($data);

        return response()->json([
            'message' => 'Data peminjaman berhasil diubah.',
            'data' => $loan->fresh(),
        ]);
    }

    public function destroy(Loan $loan): JsonResponse
    {
        // Ikut hapus file bukti dari storage ketika data dihapus
        if ($loan->bukti_file) {
            Storage::disk('public')->delete($loan->bukti_file);
        }

        $loan->delete();

        return response()->json([
            'message' => 'Data peminjaman berhasil dihapus.',
        ]);
    }
}
