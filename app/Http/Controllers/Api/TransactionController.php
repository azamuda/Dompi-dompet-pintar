<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    /**
     * Daftar seluruh transaksi pengguna.
     */
    public function index(Request $request): JsonResponse
    {
        $transactions = $request->user()
            ->transactions()
            ->orderBy('date', 'desc')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => $transactions->map(fn (Transaction $tx) => [
                'id' => (string) $tx->id,
                'type' => $tx->type,
                'amount' => (float) $tx->amount,
                'category' => $tx->category,
                'wallet' => $tx->wallet,
                'note' => $tx->note ?? '',
                'date' => $tx->date->format('Y-m-d'),
                'created_at' => $tx->created_at,
            ]),
        ]);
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
            'date' => ['required', 'date'],
        ], [
            'type.required' => 'Jenis transaksi wajib dipilih.',
            'amount.required' => 'Nominal wajib diisi.',
            'amount.min' => 'Nominal minimal Rp1.',
            'category.required' => 'Kategori wajib dipilih.',
            'wallet.required' => 'Dompet wajib dipilih.',
            'note.max' => 'Catatan maksimal 120 karakter.',
            'date.required' => 'Tanggal transaksi wajib diisi.',
        ]);

        $tx = $request->user()->transactions()->create([
            'type' => $validated['type'],
            'amount' => $validated['amount'],
            'category' => $validated['category'],
            'wallet' => $validated['wallet'],
            'note' => $validated['note'] ?? '',
            'date' => $validated['date'],
        ]);

        return response()->json([
            'message' => 'Transaksi berhasil disimpan.',
            'data' => [
                'id' => (string) $tx->id,
                'type' => $tx->type,
                'amount' => (float) $tx->amount,
                'category' => $tx->category,
                'wallet' => $tx->wallet,
                'note' => $tx->note ?? '',
                'date' => $tx->date->format('Y-m-d'),
                'created_at' => $tx->created_at,
            ],
        ], 201);
    }

    /**
     * Mengambil detail satu transaksi.
     */
    public function show(Request $request, Transaction $transaction): JsonResponse
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        return response()->json([
            'data' => [
                'id' => (string) $transaction->id,
                'type' => $transaction->type,
                'amount' => (float) $transaction->amount,
                'category' => $transaction->category,
                'wallet' => $transaction->wallet,
                'note' => $transaction->note ?? '',
                'date' => $transaction->date->format('Y-m-d'),
                'created_at' => $transaction->created_at,
            ],
        ]);
    }

    /**
     * Memperbarui transaksi.
     */
    public function update(Request $request, Transaction $transaction): JsonResponse
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'type' => ['sometimes', 'in:income,expense'],
            'amount' => ['sometimes', 'numeric', 'min:1', 'max:999999999999'],
            'category' => ['sometimes', 'string', 'max:50'],
            'wallet' => ['sometimes', 'string', 'max:50'],
            'note' => ['nullable', 'string', 'max:120'],
            'date' => ['sometimes', 'date'],
        ]);

        $transaction->update($validated);

        return response()->json([
            'message' => 'Transaksi berhasil diperbarui.',
            'data' => [
                'id' => (string) $transaction->id,
                'type' => $transaction->type,
                'amount' => (float) $transaction->amount,
                'category' => $transaction->category,
                'wallet' => $transaction->wallet,
                'note' => $transaction->note ?? '',
                'date' => $transaction->date->format('Y-m-d'),
                'created_at' => $transaction->created_at,
            ],
        ]);
    }

    /**
     * Menghapus transaksi.
     */
    public function destroy(Request $request, Transaction $transaction): JsonResponse
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $transaction->delete();

        return response()->json([
            'message' => 'Transaksi berhasil dihapus.',
        ]);
    }
}
