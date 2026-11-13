<?php

use Illuminate\Support\Facades\Route;

$serveDompi = function () {
    $indexPath = public_path('dompi/index.html');

    abort_unless(is_file($indexPath), 503, 'Dompi frontend is not built.');

    return response()->file($indexPath);
};

Route::get('/', $serveDompi);
Route::get('/{path}', $serveDompi)->where('path', '^(?!api(?:/|$)).*');
