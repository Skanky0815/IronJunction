<?php

$origins = env('LINKED_ORIGINS');

return [
    'host' => env('LINKED_HOST', '127.0.0.1'),
    'port' => (int) env('LINKED_PORT', env('PORT', 5190)),
    'origins' => $origins ? array_map('trim', explode(',', $origins)) : null,
    'max_players' => (int) env('LINKED_MAX_PLAYERS', 100),
    'keep_days' => (int) env('LINKED_KEEP_DAYS', 30),
];
