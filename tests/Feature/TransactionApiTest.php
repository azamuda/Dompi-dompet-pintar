<?php

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

test('unauthenticated requests to transactions endpoints return 401', function () {
    $this->getJson('/api/transactions')->assertUnauthorized();
    $this->postJson('/api/transactions', [])->assertUnauthorized();
});

test('user only sees their own transactions ordered by date desc then id desc', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    $older = Transaction::factory()->for($user)->create(['date' => '2026-10-01', 'note' => 'Lama']);
    $firstToday = Transaction::factory()->for($user)->create(['date' => '2026-11-10', 'note' => 'Pertama']);
    $secondToday = Transaction::factory()->for($user)->create(['date' => '2026-11-10', 'note' => 'Kedua']);
    Transaction::factory()->for($otherUser)->create(['note' => 'Milik Orang Lain']);

    Sanctum::actingAs($user);

    $response = $this->getJson('/api/transactions')->assertOk();

    $ids = collect($response->json('data'))->pluck('id')->all();
    expect($ids)->toBe([
        (string) $secondToday->id,
        (string) $firstToday->id,
        (string) $older->id,
    ]);
});

test('user can create a transaction and validation rejects invalid input', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->postJson('/api/transactions', [
        'type' => 'expense',
        'amount' => 35000,
        'category' => 'Makanan',
        'wallet' => 'GoPay',
        'note' => '  Kopi susu  ',
        'date' => '2026-11-12',
    ])->assertCreated()
        ->assertJsonPath('data.amount', 35000)
        ->assertJsonPath('data.note', 'Kopi susu')
        ->assertJsonPath('data.date', '2026-11-12');

    $this->postJson('/api/transactions', [
        'type' => 'transfer',
        'amount' => 0,
        'category' => '',
        'wallet' => '',
        'date' => '12-11-2026',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['type', 'amount', 'category', 'wallet', 'date']);
});

test('user can view, update, and delete only their own transactions', function () {
    $owner = User::factory()->create();
    $stranger = User::factory()->create();
    $transaction = Transaction::factory()->for($owner)->create([
        'note' => 'Awal',
        'amount' => 15000,
    ]);

    Sanctum::actingAs($stranger);
    $this->getJson("/api/transactions/{$transaction->id}")->assertForbidden();
    $this->putJson("/api/transactions/{$transaction->id}", ['amount' => 20000])->assertForbidden();
    $this->deleteJson("/api/transactions/{$transaction->id}")->assertForbidden();

    Sanctum::actingAs($owner);
    $this->getJson("/api/transactions/{$transaction->id}")
        ->assertOk()
        ->assertJsonPath('data.note', 'Awal');

    $this->putJson("/api/transactions/{$transaction->id}", [
        'amount' => 25000,
        'note' => null,
    ])->assertOk()
        ->assertJsonPath('data.amount', 25000)
        ->assertJsonPath('data.note', '');

    $this->deleteJson("/api/transactions/{$transaction->id}")->assertOk();
    $this->assertDatabaseMissing('transactions', ['id' => $transaction->id]);
});
