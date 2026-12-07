<?php

namespace App\Policies;

use App\Models\Budget;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class BudgetPolicy
{
    /**
     * Determine whether the user can delete the budget.
     */
    public function delete(User $user, Budget $budget): Response
    {
        return (int) $budget->user_id === (int) $user->id
            ? Response::allow()
            : Response::deny('Akses ditolak.');
    }
}
