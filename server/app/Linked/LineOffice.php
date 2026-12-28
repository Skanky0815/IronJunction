<?php

namespace App\Linked;

final class LineOffice
{
    private const HOLDS_LINE = ['accepted', 'departed'];

    private const RESULT = [
        'accept' => ['accepted', 'departed', 'entered'],
        'refuse' => ['refused'],
        'withdraw' => ['withdrawn'],
        'depart' => ['departed', 'entered'],
        'enter' => ['entered'],
    ];

    public function __construct(
        private readonly LineData $line,
        public int $tick = 0,
        public int $revision = 0,
        public array $transfers = [],
        public array $passages = [],
    ) {}

    public static function fromState(object $state, LineData $line): self
    {
        return new self($line, $state->tick, $state->revision, $state->transfers, $state->passages);
    }

    public function toState(): array
    {
        return [
            'tick' => $this->tick,
            'revision' => $this->revision,
            'transfers' => $this->transfers,
            'passages' => $this->passages,
        ];
    }

    public function transfersFor(string $station): array
    {
        return array_values(array_filter(
            $this->transfers,
            fn (object $t) => $t->from === $station || $t->to === $station,
        ));
    }

    public function holderOf(string $vehicleId): string
    {
        $holder = explode('/', $vehicleId)[0];
        $latest = 0;
        foreach ($this->transfers as $t) {
            $moved = in_array($t->phase, ['departed', 'entered'], true);
            if ($moved && $t->order > $latest && $this->contains($t->train->vehicles, $vehicleId)) {
                $latest = $t->order;
                $holder = $t->phase === 'departed' ? "line:{$t->id}" : $t->to;
            }
        }
        foreach ($this->passages as $p) {
            if ($p->order > $latest && $this->contains($p->vehicles, $vehicleId)) {
                $latest = $p->order;
                $holder = $p->to;
            }
        }

        return $holder;
    }

    public function handle(object $request): ?string
    {
        if ($request->type === 'passage') {
            return $this->recordPassage($request);
        }
        if ($request->type === 'offer') {
            return $this->offer($request);
        }
        $transfer = $this->find($this->transfers, $request->id);
        if (! $transfer) {
            return 'Unbekannte Fahrt.';
        }
        $bySender = in_array($request->type, ['withdraw', 'depart'], true);
        if ($request->station !== ($bySender ? $transfer->from : $transfer->to)) {
            return 'Falscher Bahnhof.';
        }
        $results = self::RESULT[$request->type] ?? throw new Refusal('Unbekannte Meldung.');
        if (in_array($transfer->phase, $results, true)) {
            return null;
        }

        return match ($request->type) {
            'accept' => $this->accept($transfer),
            'refuse' => $this->refuse($transfer),
            'withdraw' => $this->withdraw($transfer),
            'depart' => $this->depart($transfer, $request->train),
            'enter' => $this->enter($transfer),
        };
    }

    private function offer(object $request): ?string
    {
        if ($this->find($this->transfers, $request->id)) {
            return null;
        }
        if ($request->station === $request->to) {
            return 'Unbekanntes Ziel.';
        }
        $issue = $this->trainIssue($request->station, $request->train);
        if ($issue) {
            return $issue;
        }
        $this->transfers[] = (object) [
            'id' => $request->id,
            'from' => $request->station,
            'to' => $request->to,
            'phase' => 'offered',
            'revision' => ++$this->revision,
            'order' => 0,
            'train' => $request->train,
            'arrivesAt' => null,
        ];

        return null;
    }

    private function accept(object $transfer): ?string
    {
        if ($transfer->phase !== 'offered') {
            return 'Angebot nicht mehr offen.';
        }
        foreach ($this->transfers as $other) {
            if (in_array($other->phase, self::HOLDS_LINE, true)) {
                return 'Strecke belegt.';
            }
        }

        return $this->advance($transfer, 'accepted');
    }

    private function refuse(object $transfer): ?string
    {
        return $transfer->phase === 'offered'
            ? $this->advance($transfer, 'refused')
            : 'Angebot nicht mehr offen.';
    }

    private function withdraw(object $transfer): ?string
    {
        return in_array($transfer->phase, ['offered', 'accepted'], true)
            ? $this->advance($transfer, 'withdrawn')
            : 'Fahrt nicht mehr rücknehmbar.';
    }

    private function depart(object $transfer, object $train): ?string
    {
        if ($transfer->phase !== 'accepted') {
            return 'Fahrt nicht angenommen.';
        }
        $issue = $this->trainIssue($transfer->from, $train);
        if ($issue) {
            return $issue;
        }
        if (! TrainIdentity::same($transfer->train, $train)) {
            return 'Der Zug stimmt nicht mit dem angenommenen Angebot überein.';
        }
        $transfer->train = $train;
        $transfer->arrivesAt = $this->tick + (int) ceil($train->seconds / $this->line->fixedStep);
        $transfer->order = $this->revision + 1;

        return $this->advance($transfer, 'departed');
    }

    private function enter(object $transfer): ?string
    {
        if ($transfer->phase !== 'departed') {
            return 'Kein Zug auf der Strecke.';
        }

        return $this->tick < $transfer->arrivesAt
            ? 'Zug noch unterwegs.'
            : $this->advance($transfer, 'entered');
    }

    private function recordPassage(object $passage): ?string
    {
        if (! str_starts_with($passage->id, $passage->station.':') || ! $this->isNumber($passage->at)) {
            return 'Ungültige Zugmeldung.';
        }
        $known = $this->find($this->passages, $passage->id);
        if ($known) {
            return $this->samePassage($known, $passage) ? null : 'Abweichende Zugmeldung.';
        }
        $issue = $this->manifestIssue($passage)
            ?? $this->vehicleIssue($passage)
            ?? $this->ownershipIssue($passage->station, $passage);
        if ($issue) {
            return $issue;
        }
        if ($passage->vehicles[0]->kind !== 'locomotive' || $passage->station === $passage->to) {
            return 'Ungültiger Fahrplanverband.';
        }
        $recorded = clone $passage;
        $recorded->order = ++$this->revision;
        $this->passages[] = $recorded;

        return null;
    }

    private function samePassage(object $known, object $passage): bool
    {
        return $known->to === $passage->to
            && (float) ($known->speed ?? 0) === (float) ($passage->speed ?? 0)
            && ($known->returnFor ?? null) === ($passage->returnFor ?? null)
            && TrainIdentity::same($known, $passage);
    }

    private function manifestIssue(object $passage): ?string
    {
        $speed = property_exists($passage, 'speed') ? $passage->speed : 0;
        $valid = $this->isNumber($speed) && $speed >= 0 && $speed <= $this->line->maxSpeed;
        if (! $valid || (! empty($passage->returnFor) && $speed > 0)) {
            return 'Ungültige Übergabegeschwindigkeit.';
        }
        $loaded = array_column($passage->cargo, 'vehicleId');
        if (count(array_unique($loaded)) !== count($loaded)) {
            return 'Doppelte Wagenkarte.';
        }
        foreach ($passage->brakes as $id) {
            if (! $this->contains($passage->vehicles, $id)) {
                return 'Bremser ohne Wagen.';
            }
        }
        foreach ($passage->cargo as $load) {
            $wagon = $this->find($passage->vehicles, $load->vehicleId);
            if (! $wagon || $wagon->load !== $load->amount || ($wagon->cargo ?? null) !== $load->commodity) {
                return 'Abweichende Ladung.';
            }
        }

        return null;
    }

    private function trainIssue(string $station, object $train): ?string
    {
        $timed = $this->isNumber($train->seconds) && $train->seconds > 0;

        return $this->vehicleIssue($train)
            ?? ($timed ? null : 'Ungültige Fahrzeit.')
            ?? $this->ownershipIssue($station, $train);
    }

    private function vehicleIssue(object $formation): ?string
    {
        $ids = array_column($formation->vehicles, 'id');

        return $ids && count(array_unique($ids)) === count($formation->vehicles)
            ? null
            : 'Ungültige Fahrzeugliste.';
    }

    private function ownershipIssue(string $station, object $formation): ?string
    {
        foreach ($formation->cargo as $load) {
            if (! $this->contains($formation->vehicles, $load->vehicleId)) {
                return 'Ladung ohne Wagen.';
            }
        }
        foreach ($formation->vehicles as $vehicle) {
            if ($this->holderOf($vehicle->id) !== $station) {
                return "{$vehicle->id} gehört nicht zu {$station}.";
            }
        }

        return null;
    }

    private function advance(object $transfer, string $phase): null
    {
        $transfer->phase = $phase;
        $transfer->revision = ++$this->revision;

        return null;
    }

    private function find(array $items, string $id): ?object
    {
        return array_find($items, fn (object $item) => $item->id === $id);
    }

    private function contains(array $items, string $id): bool
    {
        return $this->find($items, $id) !== null;
    }

    private function isNumber(mixed $value): bool
    {
        return is_int($value) || (is_float($value) && is_finite($value));
    }
}
