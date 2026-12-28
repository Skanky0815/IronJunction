<?php

namespace Tests\Unit;

use App\Linked\LineOffice;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LineOfficeTest extends TestCase
{
    public static function cases(): array
    {
        $cases = json_decode(file_get_contents(__DIR__.'/../line-office-cases.json'), flags: JSON_THROW_ON_ERROR);

        return array_combine(array_column($cases, 'name'), array_map(fn (object $case) => [$case], $cases));
    }

    #[DataProvider('cases')]
    public function test_entscheidet_wie_die_nachbildung_der_spieltests(object $case): void
    {
        $office = new LineOffice($this->line());
        foreach ($case->steps as $step) {
            $office->tick = $step->tick ?? $office->tick;
            $this->assertSame($step->reason, $office->handle($step->request));
        }
        $this->assertSame($case->revision, $office->revision);
        $this->assertSame((array) $case->phases, array_column($office->transfers, 'phase', 'id'));
        foreach ($case->holders as $vehicle => $holder) {
            $this->assertSame($holder, $office->holderOf($vehicle));
        }
    }
}
