<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    /**
     * Daftar anggaran pengguna.
     */
    public function index(Request $request): JsonResponse
    {
        $budgets = $request->user()
            ->budgets()
            ->orderBy('category')
            ->get();

        return response()->json([
            'data' => $budgets->map(fn (Budget $budget) => [
                'id' => (string) $budget->id,
                'category' => $budget->category,
                'limit' => (float) $budget->limit,
                'updated_at' => $budget->updated_at,
            ]),
        ]);
    }

    /**
     * Menyimpan atau memperbarui anggaran per kategori.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'max:50'],
            'limit' => ['required', 'numeric', 'min:1'],
        ], [
            'category.required' => 'Kategori wajib dipilih.',
            'limit.required' => 'Batas anggaran wajib diisi.',
            'limit.min' => 'Batas anggaran minimal Rp1.',
        ]);

        $budget = $request->user()->budgets()->updateOrCreate(
            ['category' => $validated['category']],
            ['limit' => $validated['limit']]
        );

        return response()->json([
            'message' => 'Anggaran berhasil disimpan.',
            'data' => [
                'id' => (string) $budget->id,
                'category' => $budget->category,
                'limit' => (float) $budget->limit,
                'updated_at' => $budget->updated_at,
            ],
        ]);
    }

    /**
     * Menghapus anggaran.
     */
    public function destroy(Request $request, Budget $budget): JsonResponse
    {
        if ($budget->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $budget->delete();

        return response()->json([
            'message' => 'Anggaran berhasil dihapus.',
        ]);
    }
}
