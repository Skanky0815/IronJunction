<?php

namespace App\Linked;

final class Connection
{
    private const REPORTED = ['offer', 'depart', 'passage'];

    private ?Room $room = null;

    private string $station = '';

    public function __construct(
        private readonly MatchHost $host,
        private readonly Peer $peer,
    ) {}

    public function receive(object $message): void
    {
        if (! $this->room) {
            if ($message->type === 'hello') {
                [$this->room, $this->station] = $this->host->enter($message, $this->peer);
            }

            return;
        }
        if (! $this->active()) {
            return;
        }
        match ($message->type) {
            'progress' => $this->room->match->reportProgress($this->station, $message->tick),
            'clock' => $this->changeClock($message->action),
            'requests' => $this->handleRequests($message->requests),
            default => null,
        };
    }

    public function leave(): void
    {
        if ($this->active()) {
            $this->host->leave($this->room, $this->station);
        }
    }

    private function active(): bool
    {
        return $this->room && ($this->room->peers[$this->station] ?? null) === $this->peer;
    }

    private function changeClock(object $action): void
    {
        $this->room->match->changeClock($this->station, $action);
        $this->host->save($this->room);
        $this->room->sendClock();
    }

    private function handleRequests(array $requests): void
    {
        $office = $this->room->match->office;
        $revision = $office->revision;
        foreach ($requests as $request) {
            $reason = $this->room->match->request($this->station, $request);
            if ($reason && in_array($request->type, self::REPORTED, true)) {
                $this->peer->send(['type' => 'refused', 'message' => $reason]);
            }
        }
        if ($office->revision !== $revision) {
            $this->host->save($this->room);
            $this->room->sendView();
        }
    }
}
