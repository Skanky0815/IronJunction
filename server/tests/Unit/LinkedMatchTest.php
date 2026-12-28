<?php

namespace Tests\Unit;

use App\Linked\LinkedMatch;
use App\Linked\Refusal;
use Tests\TestCase;

class LinkedMatchTest extends TestCase
{
    private const BOTH = ['falkenried', 'westhafen'];

    private function match(): LinkedMatch
    {
        $match = LinkedMatch::start('ABCDEF', '1', $this->line());
        $match->takeSeat('a', 'falkenried');
        $match->takeSeat('b', null);

        return $match;
    }

    public function test_vergibt_jeden_bahnhof_einmal_und_erkennt_rueckkehrer(): void
    {
        $match = $this->match();
        $this->assertTrue($match->ownsSeat('b', 'westhafen'));
        $this->assertSame('falkenried', $match->takeSeat('a', null));
        $this->assertSame('westhafen', $match->takeSeat('b', 'westhafen'));
        $this->expectExceptionMessage('kein Bahnhof');
        $match->takeSeat('c', null);
    }

    public function test_gibt_einem_spieler_keinen_zweiten_bahnhof(): void
    {
        $this->expectExceptionMessage('kein Bahnhof');
        $this->match()->takeSeat('a', 'westhafen');
    }

    public function test_haelt_die_uhr_an_wenn_ein_spieler_fehlt_oder_zurueckliegt(): void
    {
        $match = $this->match();
        $match->advance(['falkenried'], 5);
        $this->assertSame(0, $match->office->tick);
        $match->advance(self::BOTH, 5);
        $this->assertSame(5, $match->office->tick);
        $match->reportProgress('falkenried', 5000);
        $match->advance(self::BOTH, 5000);
        $this->assertSame(400, $match->office->tick);
        $match->reportProgress('westhafen', 5000);
        $match->advance(self::BOTH, 5);
        $this->assertSame(405, $match->office->tick);
    }

    public function test_pausiert_sofort_und_setzt_nur_gemeinsam_fort(): void
    {
        $match = $this->match();
        $match->changeClock('westhafen', (object) ['kind' => 'pause']);
        $match->changeClock('westhafen', (object) ['kind' => 'resume']);
        $this->assertTrue($match->paused);
        $this->assertTrue($match->clockFor('falkenried', self::BOTH)['partner']['resume']);
        $match->changeClock('falkenried', (object) ['kind' => 'resume']);
        $this->assertFalse($match->paused);
        $this->assertFalse($match->clockFor('falkenried', self::BOTH)['own']['resume']);
    }

    public function test_beschleunigt_nur_gemeinsam_und_bremst_sofort(): void
    {
        $match = $this->match();
        $speed = fn (int $speed) => (object) ['kind' => 'speed', 'speed' => $speed];
        $match->changeClock('falkenried', $speed(4));
        $this->assertSame(1, $match->speed);
        $match->changeClock('westhafen', $speed(4));
        $this->assertSame(4, $match->speed);
        $match->changeClock('westhafen', $speed(2));
        $this->assertSame(2, $match->speed);
        $this->expectException(Refusal::class);
        $match->changeClock('westhafen', $speed(99));
    }
}
