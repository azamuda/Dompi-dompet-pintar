<?php

namespace App\Http\Resources;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Transaction
 */
class TransactionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array{id: string, type: string, amount: float, category: string, wallet: string, note: string, date: string, created_at: mixed, updated_at: mixed}
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'type' => $this->type,
            'amount' => (float) $this->amount,
            'category' => $this->category,
            'wallet' => $this->wallet,
            'note' => $this->note ?? '',
            'date' => $this->date->format('Y-m-d'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
