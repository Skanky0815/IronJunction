<?php

namespace App\Linked;

final class TrainIdentity
{
    private const VEHICLE_FIELDS = ['id', 'kind', 'model', 'number', 'length', 'capacity', 'load'];

    private const CARGO_FIELDS = ['vehicleId', 'commodity', 'amount'];

    public static function same(object $a, object $b): bool
    {
        return self::of($a) === self::of($b);
    }

    private static function of(object $formation): string
    {
        return json_encode([
            $formation->train->category,
            $formation->train->number,
            self::pick($formation->vehicles, self::VEHICLE_FIELDS),
            self::pick($formation->cargo, self::CARGO_FIELDS),
        ], JSON_THROW_ON_ERROR);
    }

    private static function pick(array $items, array $fields): array
    {
        return array_map(
            fn (object $item) => array_map(fn (string $field) => $item->$field ?? null, $fields),
            $items,
        );
    }
}
