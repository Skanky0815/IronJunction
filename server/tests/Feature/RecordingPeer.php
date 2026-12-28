<?php

namespace Tests\Feature;

use App\Linked\Peer;

final class RecordingPeer implements Peer
{
    public array $messages = [];

    public bool $closed = false;

    public function send(array $message): void
    {
        $this->messages[] = json_decode(json_encode($message));
    }

    public function close(): void
    {
        $this->closed = true;
    }

    public function last(string $type): ?object
    {
        return array_find(array_reverse($this->messages), fn (object $m) => $m->type === $type);
    }
}
