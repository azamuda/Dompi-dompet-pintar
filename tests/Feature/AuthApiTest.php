<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;

uses(RefreshDatabase::class);

test('user can register and receive an api token with normalized email', function () {
    $response = $this->postJson('/api/register', [
        'name' => '  Budi Santoso  ',
        'email' => '  Budi@Example.COM ',
        'password' => 'Rahasia123',
    ]);

    $response->assertCreated()
        ->assertJsonStructure([
            'message',
            'user' => ['id', 'name', 'email', 'created_at'],
            'token',
        ])
        ->assertJsonPath('user.name', 'Budi Santoso')
        ->assertJsonPath('user.email', 'budi@example.com');

    $this->assertDatabaseHas('users', [
        'email' => 'budi@example.com',
        'name' => 'Budi Santoso',
    ]);
});

test('registration rejects duplicate email and weak passwords', function () {
    User::factory()->create(['email' => 'ada@example.com']);

    $this->postJson('/api/register', [
        'name' => 'Duplikat',
        'email' => 'ADA@example.com',
        'password' => 'Rahasia123',
    ])->assertUnprocessable()->assertJsonValidationErrors('email');

    $this->postJson('/api/register', [
        'name' => 'Lemah',
        'email' => 'lemah@example.com',
        'password' => 'tanpaangka',
    ])->assertUnprocessable()->assertJsonValidationErrors('password');
});

test('user can login with case-insensitive email and fails with wrong credentials', function () {
    User::factory()->create([
        'email' => 'user@example.com',
        'password' => 'Rahasia123',
    ]);

    $this->postJson('/api/login', [
        'email' => 'USER@EXAMPLE.COM',
        'password' => 'Rahasia123',
    ])->assertOk()
        ->assertJsonStructure(['message', 'user' => ['id', 'name', 'email'], 'token']);

    $this->postJson('/api/login', [
        'email' => 'user@example.com',
        'password' => 'Salah123',
    ])->assertUnprocessable()->assertJsonValidationErrors('email');
});

test('authenticated user can fetch and update profile while guest gets 401', function () {
    $this->getJson('/api/user')->assertUnauthorized();

    $user = User::factory()->create(['name' => 'Nama Awal']);
    $token = $user->createToken('dompi-token')->plainTextToken;

    $this->withToken($token)
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('user.email', $user->email);

    $this->withToken($token)
        ->putJson('/api/user/profile', ['name' => '  Nama Baru  '])
        ->assertOk()
        ->assertJsonPath('user.name', 'Nama Baru');

    expect($user->fresh()->name)->toBe('Nama Baru');
});

test('logout deletes the active access token', function () {
    $user = User::factory()->create();
    $token = $user->createToken('dompi-token')->plainTextToken;

    $this->withToken($token)
        ->postJson('/api/logout')
        ->assertOk();

    $this->assertDatabaseCount('personal_access_tokens', 0);

    app('auth')->forgetGuards();

    $this->withToken($token)
        ->getJson('/api/user')
        ->assertUnauthorized();
});

test('forgot password sends reset notification with frontend url and hides unknown emails', function () {
    Notification::fake();

    $user = User::factory()->create(['email' => 'lupa@example.com']);

    $existingResponse = $this->postJson('/api/forgot-password', [
        'email' => 'LUPA@example.com',
    ])->assertOk();

    $unknownResponse = $this->postJson('/api/forgot-password', [
        'email' => 'tidakada@example.com',
    ])->assertOk();

    expect($existingResponse->json('message'))->toBe($unknownResponse->json('message'));

    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
        $url = $notification->toMail($user)->actionUrl;

        return str_contains($url, '/reset-password?')
            && str_contains($url, 'token=')
            && str_contains($url, urlencode($user->email));
    });
});

test('reset password updates password, revokes existing tokens, and rejects invalid tokens', function () {
    $user = User::factory()->create([
        'email' => 'reset@example.com',
        'password' => 'Lama1234',
    ]);
    $user->createToken('old-session');

    $token = Password::broker()->createToken($user);

    $this->postJson('/api/reset-password', [
        'token' => 'invalid-token',
        'email' => 'reset@example.com',
        'password' => 'Baru1234',
        'password_confirmation' => 'Baru1234',
    ])->assertUnprocessable()->assertJsonValidationErrors('email');

    $this->postJson('/api/reset-password', [
        'token' => $token,
        'email' => 'reset@example.com',
        'password' => 'Baru1234',
        'password_confirmation' => 'Baru1234',
    ])->assertOk();

    expect(Hash::check('Baru1234', $user->fresh()->password))->toBeTrue();
    $this->assertDatabaseCount('personal_access_tokens', 0);
});
