<?php

namespace App\Linked;

use Throwable;

final class MatchHost
{
    private const SAVE_TICKS = 200;

    private array $rooms = [];

    public function __construct(
        private readonly MatchStore $store,
        private readonly LineData $line,
    ) {}

    public function connect(Peer $peer): Connection
    {
        return new Connection($this, $peer);
    }

    public function advance(int $steps): void
    {
        foreach ($this->rooms as $room) {
            $room->match->advance($room->online(), $steps);
            if ($room->match->office->tick - $room->savedTick >= self::SAVE_TICKS) {
                $this->saveLater($room);
            }
        }
    }

    public function announce(): void
    {
        foreach ($this->rooms as $room) {
            $room->sendClock();
        }
    }

    public function removeOlderThan(int $days): void
    {
        $this->store->removeOlderThan($days);
    }

    public function save(Room $room): void
    {
        $room->savedTick = $room->match->office->tick;
        $this->store->save($room->match);
    }

    public function enter(object $hello, Peer $peer): array
    {
        $room = $this->find($hello);
        try {
            $station = $this->seat($room, $hello, $peer);
            $this->save($room);
        } catch (Throwable $error) {
            $room->peers = array_filter($room->peers, fn (Peer $other) => $other !== $peer);
            if (! $room->peers) {
                unset($this->rooms[$room->match->code]);
            }
            throw $error;
        }
        $room->sendClock();

        return [$room, $station];
    }

    public function leave(Room $room, string $station): void
    {
        unset($room->peers[$station]);
        if ($room->peers) {
            $room->sendClock();

            return;
        }
        unset($this->rooms[$room->match->code]);
        $this->saveLater($room);
    }

    private function saveLater(Room $room): void
    {
        try {
            $this->save($room);
        } catch (Throwable $error) {
            report($error);
        }
    }

    private function find(object $hello): Room
    {
        $code = $hello->code ?? null;
        if (! $code) {
            return $this->open(LinkedMatch::start(
                $this->store->newCode(),
                $hello->version,
                $this->line,
                $hello->station ?? null,
                $hello->partner ?? null,
            ));
        }

        return $this->rooms[$code] ?? $this->open(
            $this->store->load($code) ?? throw new Refusal('Diese Partie gibt es nicht.'),
        );
    }

    private function open(LinkedMatch $match): Room
    {
        return $this->rooms[$match->code] = new Room($match);
    }

    private function seat(Room $room, object $hello, Peer $peer): string
    {
        $match = $room->match;
        $this->checkSeat($match, $hello);
        $station = $match->takeSeat($hello->token, $hello->station ?? null);
        $former = $room->peers[$station] ?? null;
        $room->peers[$station] = $peer;
        $former?->send([
            'type' => 'refused',
            'message' => 'Die Partie wurde in einem anderen Fenster geöffnet.',
        ]);
        $former?->close();
        $peer->send([
            'type' => 'welcome',
            'code' => $match->code,
            'station' => $station,
            'partner' => $match->partnerOf($station),
            ...$room->view($station),
        ]);

        return $station;
    }

    private function checkSeat(LinkedMatch $match, object $hello): void
    {
        if ($match->version !== $hello->version) {
            throw new Refusal('Die Spielversionen passen nicht zusammen.');
        }
        $hasState = $hello->hasState ?? null;
        $station = $hello->station ?? null;
        if ($hasState === false && $match->ownsSeat($hello->token)) {
            throw new Refusal('Der Spielstand dieser Partie fehlt in diesem Browser.');
        }
        if ($hasState && (! $station || ! $match->ownsSeat($hello->token, $station))) {
            throw new Refusal('Der Spielstand gehört nicht zu diesem Platz.');
        }
    }
}
