<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class TransactionController extends Controller
{
    /**
     * Pesan validasi berbahasa Indonesia untuk transaksi.
     *
     * @var array<string, string>
     */
    private const MESSAGES = [
        'type.required' => 'Jenis transaksi wajib dipilih.',
        'type.in' => 'Jenis transaksi tidak valid.',
        'amount.required' => 'Nominal wajib diisi.',
        'amount.numeric' => 'Nominal harus berupa angka.',
        'amount.min' => 'Nominal minimal Rp1.',
        'amount.max' => 'Nominal terlalu besar.',
        'category.required' => 'Kategori wajib dipilih.',
        'category.max' => 'Kategori maksimal 50 karakter.',
        'wallet.required' => 'Dompet wajib dipilih.',
        'wallet.max' => 'Nama dompet maksimal 50 karakter.',
        'note.max' => 'Catatan maksimal 120 karakter.',
        'date.required' => 'Tanggal transaksi wajib diisi.',
        'date.date_format' => 'Format tanggal harus YYYY-MM-DD.',
    ];

    /**
     * Daftar seluruh transaksi pengguna (100 record per halaman, cursor-based).
     *
     * Query param: ?per_page=N (1–200, default 100)
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->query('per_page', 100), 1), 200);

        $transactions = $request->user()
            ->transactions()
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->cursorPaginate($perPage);

        return TransactionResource::collection($transactions);
    }

    /**
     * Menyimpan transaksi baru.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:income,expense'],
            'amount' => ['required', 'numeric', 'min:1', 'max:999999999999'],
            'category' => ['required', 'string', 'max:50'],
            'wallet' => ['required', 'string', 'max:50'],
            'note' => ['nullable', 'string', 'max:120'],
            'date' => ['required', 'date_format:Y-m-d'],
        ], self::MESSAGES);

        $validated['note'] = trim($validated['note'] ?? '');

        $transaction = $request->user()->transactions()->create($validated);

        return (new TransactionResource($transaction))
            ->additional(['message' => 'Transaksi berhasil disimpan.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Mengambil detail satu transaksi.
     */
    public function show(Transaction $transaction): TransactionResource
    {
        Gate::authorize('view', $transaction);

        return new TransactionResource($transaction);
    }

    /**
     * Memperbarui transaksi.
     */
    public function update(Request $request, Transaction $transaction): TransactionResource
    {
        Gate::authorize('update', $transaction);

        $validated = $request->validate([
            'type' => ['sometimes', 'required', 'in:income,expense'],
            'amount' => ['sometimes', 'required', 'numeric', 'min:1', 'max:999999999999'],
            'category' => ['sometimes', 'required', 'string', 'max:50'],
            'wallet' => ['sometimes', 'required', 'string', 'max:50'],
            'note' => ['sometimes', 'nullable', 'string', 'max:120'],
            'date' => ['sometimes', 'required', 'date_format:Y-m-d'],
        ], self::MESSAGES);

        // Kolom `note` tidak nullable di database, jadi nilai null diubah menjadi string kosong.
        if (array_key_exists('note', $validated)) {
            $validated['note'] = trim($validated['note'] ?? '');
        }

        $transaction->update($validated);

        return (new TransactionResource($transaction))
            ->additional(['message' => 'Transaksi berhasil diperbarui.']);
    }

    /**
     * Menghapus transaksi.
     */
    public function destroy(Transaction $transaction): JsonResponse
    {
        Gate::authorize('delete', $transaction);

        $transaction->delete();

        return response()->json([
            'message' => 'Transaksi berhasil dihapus.',
        ]);
    }
}
