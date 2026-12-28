<?php

namespace App\Linked;

final class Room
{
    public array $peers = [];

    public int $savedTick = 0;

    public function __construct(public readonly LinkedMatch $match) {}

    public function online(): array
    {
        return array_keys($this->peers);
    }

    public function sendClock(): void
    {
        foreach ($this->peers as $station => $peer) {
            $peer->send([
                'type' => 'clock',
                'clock' => $this->match->clockFor($station, $this->online()),
            ]);
        }
    }

    public function sendView(): void
    {
        foreach ($this->peers as $station => $peer) {
            $peer->send(['type' => 'view', ...$this->view($station)]);
        }
    }

    public function view(string $station): array
    {
        return [
            'passages' => $this->match->office->passages,
            'transfers' => $this->match->office->transfersFor($station),
        ];
    }
}
