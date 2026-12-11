<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BudgetResource;
use App\Models\Budget;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class BudgetController extends Controller
{
    /**
     * Daftar anggaran pengguna.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $budgets = $request->user()
            ->budgets()
            ->orderBy('category')
            ->get();

        return BudgetResource::collection($budgets);
    }

    /**
     * Menyimpan atau memperbarui anggaran per kategori.
     *
     * Mengembalikan 201 saat anggaran baru dibuat, 200 saat diperbarui.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'max:50'],
            'limit' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
        ], [
            'category.required' => 'Kategori wajib dipilih.',
            'category.max' => 'Kategori maksimal 50 karakter.',
            'limit.required' => 'Batas anggaran wajib diisi.',
            'limit.numeric' => 'Batas anggaran harus berupa angka.',
            'limit.min' => 'Batas anggaran minimal Rp1.',
            'limit.max' => 'Batas anggaran terlalu besar.',
        ]);

        $budget = $request->user()->budgets()->updateOrCreate(
            ['category' => $validated['category']],
            ['limit' => $validated['limit']]
        );

        $statusCode = $budget->wasRecentlyCreated ? 201 : 200;

        return (new BudgetResource($budget))
            ->additional(['message' => 'Anggaran berhasil disimpan.'])
            ->response()
            ->setStatusCode($statusCode);
    }

    /**
     * Memperbarui batas anggaran berdasarkan ID.
     */
    public function update(Request $request, Budget $budget): JsonResponse
    {
        Gate::authorize('update', $budget);

        $validated = $request->validate([
            'limit' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
        ], [
            'limit.required' => 'Batas anggaran wajib diisi.',
            'limit.numeric' => 'Batas anggaran harus berupa angka.',
            'limit.min' => 'Batas anggaran minimal Rp1.',
            'limit.max' => 'Batas anggaran terlalu besar.',
        ]);

        $budget->update($validated);

        return (new BudgetResource($budget))
            ->additional(['message' => 'Anggaran berhasil diperbarui.'])
            ->response();
    }

    /**
     * Menghapus anggaran.
     */
    public function destroy(Budget $budget): JsonResponse
    {
        Gate::authorize('delete', $budget);

        $budget->delete();

        return response()->json([
            'message' => 'Anggaran berhasil dihapus.',
        ]);
    }
}
