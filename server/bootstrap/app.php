<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(health: '/up')
    ->withExceptions(fn (Exceptions $exceptions) => null)
    ->create();
