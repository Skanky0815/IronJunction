<?php

namespace App\Linked;

final class LinkedMatch
{
    private const SPEEDS = [1, 2, 4, 8];

    private const MAX_LAG = 400;

    public function __construct(
        public readonly string $code,
        public readonly string $version,
        public readonly LineOffice $office,
        public array $seats,
        public bool $paused = false,
        public int $speed = 1,
    ) {}

    public static function start(
        string $code,
        string $version,
        LineData $line,
        ?string $station = null,
        ?string $partner = null,
    ): self {
        $seats = array_map(fn () => new Seat, array_flip($line->selectPair($station, $partner)));

        return new self($code, $version, new LineOffice($line), $seats);
    }

    public static function fromState(object $state, LineData $line): self
    {
        return new self(
            $state->code,
            $state->version,
            LineOffice::fromState($state->office, $line),
            array_map(Seat::fromState(...), (array) $state->seats),
            $state->paused,
            $state->speed,
        );
    }

    public function toState(): array
    {
        return [
            'code' => $this->code,
            'version' => $this->version,
            'paused' => $this->paused,
            'speed' => $this->speed,
            'office' => $this->office->toState(),
            'seats' => array_map(fn (Seat $seat) => $seat->toState(), $this->seats),
        ];
    }

    public function partnerOf(string $station): string
    {
        return array_find(array_keys($this->seats), fn (string $id) => $id !== $station);
    }

    public function ownsSeat(string $token, ?string $station = null): bool
    {
        return $this->findSeat($token, $station) !== null;
    }

    public function takeSeat(string $token, ?string $wanted): string
    {
        $station = $this->findSeat($token, $wanted)
            ?? $this->findSeat(null, $wanted)
            ?? throw new Refusal('In dieser Partie ist kein Bahnhof mehr frei.');
        $this->seats[$station]->token = $token;

        return $station;
    }

    public function changeClock(string $station, object $action): void
    {
        match ($action->kind) {
            'speed' => $this->changeSpeed($station, $action->speed),
            'pause' => $this->pause(),
            'resume' => $this->resume($station),
            default => throw new Refusal('Unbekannte Uhreinstellung.'),
        };
    }

    public function reportProgress(string $station, mixed $tick): void
    {
        if (is_int($tick) && $tick >= 0) {
            $this->seats[$station]->tick = $tick;
        }
    }

    public function running(array $online): bool
    {
        return ! $this->paused && ! array_diff(array_keys($this->seats), $online);
    }

    public function advance(array $online, int $steps): void
    {
        if (! $this->running($online)) {
            return;
        }
        $slowest = min(array_map(fn (Seat $seat) => $seat->tick, array_values($this->seats)));
        $limit = $slowest + self::MAX_LAG * $this->speed;
        $target = $this->office->tick + $steps * $this->speed;
        $this->office->tick = max($this->office->tick, min($target, $limit));
    }

    public function request(string $station, object $request): ?string
    {
        if ($request->station !== $station) {
            throw new Refusal('Falscher Bahnhof.');
        }
        $needsTarget = in_array($request->type, ['offer', 'passage'], true);
        if ($needsTarget && $request->to !== $this->partnerOf($station)) {
            throw new Refusal('Unbekanntes Ziel.');
        }

        return $this->office->handle($request);
    }

    public function clockFor(string $station, array $online): array
    {
        $partner = $this->partnerOf($station);

        return [
            'tick' => $this->office->tick,
            'running' => $this->running($online),
            'paused' => $this->paused,
            'speed' => $this->speed,
            'partnerJoined' => $this->seats[$partner]->token !== null,
            'partnerOnline' => in_array($partner, $online, true),
            'own' => $this->seats[$station]->wish(),
            'partner' => $this->seats[$partner]->wish(),
        ];
    }

    private function findSeat(?string $token, ?string $station): ?string
    {
        return array_find_key(
            $this->seats,
            fn (Seat $seat, string $id) => $seat->token === $token && (! $station || $id === $station),
        );
    }

    private function changeSpeed(string $station, mixed $speed): void
    {
        if (! in_array($speed, self::SPEEDS, true)) {
            throw new Refusal('Unbekanntes Tempo.');
        }
        $this->seats[$station]->wantsSpeed = $speed;
        if ($speed > $this->speed && ! $this->everySeat(fn (Seat $s) => $s->wantsSpeed === $speed)) {
            return;
        }
        $this->speed = $speed;
        foreach ($this->seats as $seat) {
            $seat->wantsSpeed = null;
        }
    }

    private function pause(): void
    {
        $this->paused = true;
        foreach ($this->seats as $seat) {
            $seat->clearWish();
        }
    }

    private function resume(string $station): void
    {
        $this->seats[$station]->wantsResume = true;
        if (! $this->everySeat(fn (Seat $s) => $s->wantsResume)) {
            return;
        }
        $this->paused = false;
        foreach ($this->seats as $seat) {
            $seat->wantsResume = false;
        }
    }

    private function everySeat(callable $check): bool
    {
        return array_all($this->seats, fn (Seat $seat) => $check($seat));
    }
}
