<?php

namespace App\Linked;

final readonly class LineData
{
    public function __construct(
        public float $fixedStep,
        public float $maxSpeed,
        public array $pairs,
    ) {}

    public static function fromFile(string $path): self
    {
        $data = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);

        return new self($data['fixedStep'], $data['maxSpeed'], $data['pairs']);
    }

    public function selectPair(?string $station, ?string $partner): array
    {
        foreach ($this->pairs as $pair) {
            $matches = (! $station || in_array($station, $pair, true))
                && (! $partner || in_array($partner, $pair, true));
            if ($matches && (! $station || $station !== $partner)) {
                return $pair;
            }
        }
        throw new Refusal('Keine gemeinsame Strecke zwischen diesen Bahnhöfen.');
    }
}
