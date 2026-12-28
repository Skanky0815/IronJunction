<?php

namespace App\Linked;

interface Peer
{
    public function send(array $message): void;

    public function close(): void;
}
