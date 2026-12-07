<?php

use App\Models\Budget;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

test('unauthenticated requests to budgets endpoints return 401', function () {
    $this->getJson('/api/budgets')->assertUnauthorized();
    $this->postJson('/api/budgets', [])->assertUnauthorized();
});

test('user only sees their own budgets ordered by category', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    Budget::factory()->for($user)->create(['category' => 'Transportasi', 'limit' => 500000]);
    Budget::factory()->for($user)->create(['category' => 'Makanan', 'limit' => 1500000]);
    Budget::factory()->for($otherUser)->create(['category' => 'Hiburan', 'limit' => 300000]);

    Sanctum::actingAs($user);

    $response = $this->getJson('/api/budgets')->assertOk();

    $categories = collect($response->json('data'))->pluck('category')->all();
    expect($categories)->toBe(['Makanan', 'Transportasi']);
});

test('storing budget creates and upserts category limit and validates limit', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->postJson('/api/budgets', [
        'category' => 'Makanan',
        'limit' => 1000000,
    ])->assertCreated()
        ->assertJsonPath('data.limit', 1000000);

    $this->postJson('/api/budgets', [
        'category' => 'Makanan',
        'limit' => 1750000,
    ])->assertOk()
        ->assertJsonPath('data.limit', 1750000);

    expect($user->budgets()->where('category', 'Makanan')->count())->toBe(1);

    $this->postJson('/api/budgets', [
        'category' => 'Makanan',
        'limit' => 0,
    ])->assertUnprocessable()->assertJsonValidationErrors('limit');
});

test('user can delete only their own budget', function () {
    $owner = User::factory()->create();
    $stranger = User::factory()->create();
    $budget = Budget::factory()->for($owner)->create(['category' => 'Belanja']);

    Sanctum::actingAs($stranger);
    $this->deleteJson("/api/budgets/{$budget->id}")->assertForbidden();

    Sanctum::actingAs($owner);
    $this->deleteJson("/api/budgets/{$budget->id}")->assertOk();

    $this->assertDatabaseMissing('budgets', ['id' => $budget->id]);
});
