<?php

namespace App\Linked;

final class Seat
{
    public function __construct(
        public ?string $token = null,
        public int $tick = 0,
        public bool $wantsResume = false,
        public ?int $wantsSpeed = null,
    ) {}

    public function wish(): array
    {
        return ['resume' => $this->wantsResume, 'speed' => $this->wantsSpeed];
    }

    public function clearWish(): void
    {
        $this->wantsResume = false;
        $this->wantsSpeed = null;
    }

    public function toState(): array
    {
        return ['token' => $this->token, 'tick' => $this->tick, 'wish' => $this->wish()];
    }

    public static function fromState(object $state): self
    {
        return new self($state->token, $state->tick, $state->wish->resume, $state->wish->speed);
    }
}
