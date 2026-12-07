<?php

namespace App\Policies;

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class TransactionPolicy
{
    /**
     * Determine whether the user can view the transaction.
     */
    public function view(User $user, Transaction $transaction): Response
    {
        return $this->owns($user, $transaction);
    }

    /**
     * Determine whether the user can update the transaction.
     */
    public function update(User $user, Transaction $transaction): Response
    {
        return $this->owns($user, $transaction);
    }

    /**
     * Determine whether the user can delete the transaction.
     */
    public function delete(User $user, Transaction $transaction): Response
    {
        return $this->owns($user, $transaction);
    }

    /**
     * Only the owner of a transaction may access it.
     */
    private function owns(User $user, Transaction $transaction): Response
    {
        return (int) $transaction->user_id === (int) $user->id
            ? Response::allow()
            : Response::deny('Akses ditolak.');
    }
}
