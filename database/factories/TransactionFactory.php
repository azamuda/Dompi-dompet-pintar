<?php

namespace Database\Factories;

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => 'expense',
            'amount' => fake()->numberBetween(5_000, 500_000),
            'category' => fake()->randomElement(['Makanan', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan']),
            'wallet' => fake()->randomElement(['Tunai', 'BCA', 'GoPay']),
            'note' => fake()->sentence(3),
            'date' => fake()->dateTimeBetween('-2 months', 'now')->format('Y-m-d'),
        ];
    }

    /**
     * Indicate that the transaction is an income.
     */
    public function income(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'income',
            'amount' => fake()->numberBetween(1_000_000, 10_000_000),
            'category' => fake()->randomElement(['Gaji', 'Bonus', 'Usaha']),
        ]);
    }
}
