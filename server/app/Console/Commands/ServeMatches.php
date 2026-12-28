<?php

namespace App\Console\Commands;

use App\Linked\DatabaseMatchStore;
use App\Linked\LineData;
use App\Linked\MatchHost;
use App\Linked\Socket\SocketServer;
use Illuminate\Console\Command;
use React\EventLoop\Loop;
use RuntimeException;

class ServeMatches extends Command
{
    protected $signature = 'match:serve';

    protected $description = 'Startet die Streckenstelle für gemeinsame Partien';

    public function handle(): int
    {
        $address = config('linked.host').':'.config('linked.port');
        $line = LineData::fromFile(resource_path('line-data.json'));
        $server = new SocketServer(
            new MatchHost(new DatabaseMatchStore($line), $line),
            config('linked.origins'),
            config('linked.max_players'),
            config('linked.keep_days'),
        );
        try {
            $server->listen($address);
        } catch (RuntimeException $error) {
            $this->error($error->getMessage());

            return self::FAILURE;
        }
        $this->info("Streckenstelle bereit: ws://{$address}");
        $this->stopOnSignal($server);
        Loop::run();

        return self::SUCCESS;
    }

    private function stopOnSignal(SocketServer $server): void
    {
        if (! extension_loaded('pcntl')) {
            return;
        }
        $stop = function () use ($server) {
            $server->stop();
            Loop::stop();
        };
        Loop::addSignal(SIGINT, $stop);
        Loop::addSignal(SIGTERM, $stop);
    }
}
