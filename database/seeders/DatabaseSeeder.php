<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database with a demo account.
     *
     * Login: test@example.com / password
     */
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        Transaction::factory()->income()->count(3)->for($user)->create();
        Transaction::factory()->count(20)->for($user)->create();

        foreach (['Makanan' => 1_500_000, 'Transportasi' => 500_000, 'Hiburan' => 300_000] as $category => $limit) {
            Budget::factory()->for($user)->create([
                'category' => $category,
                'limit' => $limit,
            ]);
        }
    }
}
