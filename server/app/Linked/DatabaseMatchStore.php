<?php

namespace App\Linked;

use App\Models\SavedMatch;

final class DatabaseMatchStore implements MatchStore
{
    private const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    private const CODE = '/^[A-Z2-9]{6}$/D';

    public function __construct(private readonly LineData $line) {}

    public function newCode(): string
    {
        do {
            $code = '';
            for ($i = 0; $i < 6; $i++) {
                $code .= self::LETTERS[random_int(0, 31)];
            }
        } while (SavedMatch::whereKey($code)->exists());

        return $code;
    }

    public function save(LinkedMatch $match): void
    {
        SavedMatch::upsert([[
            'code' => $match->code,
            'state' => json_encode($match->toState(), JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
        ]], 'code', ['state']);
    }

    public function load(string $code): ?LinkedMatch
    {
        $saved = preg_match(self::CODE, $code) ? SavedMatch::find($code) : null;

        return $saved
            ? LinkedMatch::fromState(json_decode($saved->state, flags: JSON_THROW_ON_ERROR), $this->line)
            : null;
    }

    public function removeOlderThan(int $days): void
    {
        SavedMatch::where('updated_at', '<', now()->subDays($days))->delete();
    }
}
