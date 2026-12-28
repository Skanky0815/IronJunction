<?php

namespace App\Linked;

interface MatchStore
{
    public function newCode(): string;

    public function save(LinkedMatch $match): void;

    public function load(string $code): ?LinkedMatch;

    public function removeOlderThan(int $days): void;
}
