<?php

namespace Tests\Feature;

use App\Linked\Connection;
use App\Linked\DatabaseMatchStore;
use App\Linked\MatchHost;
use App\Models\SavedMatch;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MatchHostTest extends TestCase
{
    use RefreshDatabase;

    private const TRAIN = [
        'train' => ['category' => 'Üb', 'number' => 45001],
        'vehicles' => [
            ['id' => 'falkenried/lok', 'kind' => 'locomotive', 'model' => 't3', 'number' => '1', 'length' => 8.5, 'capacity' => 0, 'load' => 0, 'cargo' => null, 'wear' => []],
            ['id' => 'falkenried/wagen', 'kind' => 'wagon', 'model' => 'o', 'number' => '2', 'length' => 9, 'capacity' => 15, 'load' => 8, 'cargo' => 'timber', 'wear' => []],
        ],
        'cargo' => [['vehicleId' => 'falkenried/wagen', 'commodity' => 'timber', 'amount' => 8]],
        'seconds' => 5,
    ];

    private function host(): MatchHost
    {
        return new MatchHost(new DatabaseMatchStore($this->line()), $this->line());
    }

    private function join(MatchHost $host, array $hello): array
    {
        $peer = new RecordingPeer;
        $connection = $host->connect($peer);
        $this->receive($connection, ['type' => 'hello', 'version' => '1', 'station' => null, ...$hello]);

        return [$connection, $peer, $peer->last('welcome')->code];
    }

    private function receive(Connection $connection, array $message): void
    {
        $connection->receive(json_decode(json_encode($message)));
    }

    private function request(Connection $connection, array $request): void
    {
        $this->receive($connection, ['type' => 'requests', 'requests' => [$request]]);
    }

    private function pair(MatchHost $host): array
    {
        [$a, $peerA, $code] = $this->join($host, ['code' => null, 'station' => 'falkenried', 'token' => 'a']);
        [$b, $peerB] = $this->join($host, ['code' => $code, 'token' => 'b']);

        return [$a, $peerA, $b, $peerB, $code];
    }

    public function test_bringt_einen_zug_ueber_den_server_ans_ziel_auch_nach_dessen_neustart(): void
    {
        $host = $this->host();
        [$a, , $b, $peerB, $code] = $this->pair($host);
        $trip = ['id' => 'falkenried:1', 'station' => 'falkenried'];
        $this->request($a, [...$trip, 'type' => 'offer', 'to' => 'westhafen', 'train' => self::TRAIN]);
        $this->request($b, [...$trip, 'type' => 'accept', 'station' => 'westhafen']);
        $this->request($a, [...$trip, 'type' => 'depart', 'train' => self::TRAIN]);
        $this->assertSame('departed', $peerB->last('view')->transfers[0]->phase);
        $host->advance(50);

        $host = $this->host();
        $this->join($host, ['code' => $code, 'token' => 'a', 'station' => 'falkenried', 'hasState' => true]);
        [$b, $peerB] = $this->join($host, ['code' => $code, 'token' => 'b', 'station' => 'westhafen', 'hasState' => true]);
        $this->assertSame('departed', $peerB->last('welcome')->transfers[0]->phase);
        $enter = [...$trip, 'type' => 'enter', 'station' => 'westhafen'];
        $this->request($b, $enter);
        $this->assertNull($peerB->last('view'));
        $host->advance(100);
        $this->request($b, $enter);
        $this->assertSame('entered', $peerB->last('view')->transfers[0]->phase);
        $this->assertEquals(json_decode(json_encode(self::TRAIN)), $peerB->last('view')->transfers[0]->train);
    }

    public function test_wartet_auf_getrennte_spieler_und_ersetzt_ein_altes_fenster(): void
    {
        $host = $this->host();
        [, $peerA, $b, , $code] = $this->pair($host);
        $host->advance(3);
        $b->leave();
        $host->advance(3);
        $host->announce();
        $this->assertSame(3, $peerA->last('clock')->clock->tick);
        [, $again] = $this->join($host, ['code' => $code, 'station' => 'falkenried', 'token' => 'a']);
        $this->assertStringContainsString('anderen Fenster', $peerA->last('refused')->message);
        $this->assertTrue($peerA->closed);
        $this->join($host, ['code' => $code, 'token' => 'b']);
        $host->advance(3);
        $host->announce();
        $this->assertSame(6, $again->last('clock')->clock->tick);
    }

    public function test_legt_eine_verlassene_partie_ab_und_oeffnet_sie_wieder(): void
    {
        $host = $this->host();
        [$a, , $b, , $code] = $this->pair($host);
        $host->advance(7);
        $a->leave();
        $b->leave();
        $this->assertSame(7, json_decode(SavedMatch::find($code)->state)->office->tick);
        $host->advance(7);
        [, $again] = $this->join($host, ['code' => $code, 'token' => 'a']);
        $this->assertSame(7, $again->last('clock')->clock->tick);
    }

    public function test_weist_unbekannte_partien_ab(): void
    {
        $this->expectExceptionMessage('gibt es nicht');
        $this->join($this->host(), ['code' => 'XXXXXX', 'token' => 'a']);
    }

    public function test_weist_fremde_spielversionen_ab(): void
    {
        $host = $this->host();
        [, , $code] = $this->join($host, ['code' => null, 'token' => 'a']);
        $this->expectExceptionMessage('Spielversionen');
        $this->join($host, ['code' => $code, 'token' => 'b', 'version' => '2']);
    }

    public function test_schuetzt_einen_belegten_platz_vor_einem_neustart_ohne_spielstand(): void
    {
        $host = $this->host();
        [, , $code] = $this->join($host, ['code' => null, 'token' => 'a']);
        $this->expectExceptionMessage('Spielstand');
        $this->join($host, ['code' => $code, 'token' => 'a', 'hasState' => false]);
    }

    public function test_meldet_eine_abweichende_abfahrt_und_behaelt_den_angenommenen_zug(): void
    {
        [$a, $peerA, $b, $peerB] = $this->pair($this->host());
        $trip = ['id' => 'falkenried:1', 'station' => 'falkenried'];
        $this->request($a, [...$trip, 'type' => 'offer', 'to' => 'westhafen', 'train' => self::TRAIN]);
        $this->request($b, [...$trip, 'type' => 'accept', 'station' => 'westhafen']);
        $other = [...self::TRAIN, 'train' => ['category' => 'Üb', 'number' => 45003]];
        $this->request($a, [...$trip, 'type' => 'depart', 'train' => $other]);
        $this->assertStringContainsString('Angebot', $peerA->last('refused')->message);
        $transfer = $peerB->last('view')->transfers[0];
        $this->assertSame('accepted', $transfer->phase);
        $this->assertSame(45001, $transfer->train->train->number);
    }

    public function test_behaelt_bahnhofspaar_und_erste_zugmeldung_ueber_einen_neustart(): void
    {
        [$a, $peerA, $code] = $this->join($this->host(), ['code' => null, 'station' => 'rosenburg', 'partner' => 'lindenau', 'token' => 'a']);
        $this->assertSame('lindenau', $peerA->last('welcome')->partner);
        $passage = [
            'type' => 'passage', 'id' => 'rosenburg:fahrt', 'station' => 'rosenburg', 'to' => 'lindenau', 'at' => 32000,
            'train' => ['category' => 'P', 'number' => 1202], 'cargo' => [], 'brakes' => [],
            'vehicles' => [[...self::TRAIN['vehicles'][0], 'id' => 'rosenburg/lok']],
        ];
        $this->request($a, $passage);
        $this->request($a, [...$passage, 'at' => 32001]);
        [, $peerB] = $this->join($this->host(), ['code' => $code, 'token' => 'b']);
        $welcome = $peerB->last('welcome');
        $this->assertSame(['lindenau', 'rosenburg'], [$welcome->station, $welcome->partner]);
        $this->assertCount(1, $welcome->passages);
        $this->assertSame(32000, $welcome->passages[0]->at);
    }

    public function test_loescht_partien_nach_ablauf_der_frist(): void
    {
        $host = $this->host();
        [, , $code] = $this->join($host, ['code' => null, 'token' => 'a']);
        $host->removeOlderThan(30);
        $this->assertNotNull(SavedMatch::find($code));
        $this->travel(31)->days();
        $host->removeOlderThan(30);
        $this->assertNull(SavedMatch::find($code));
    }
}
