<?php

namespace App\Linked\Socket;

use App\Linked\MatchHost;
use Psr\Http\Message\ServerRequestInterface;
use Ratchet\RFC6455\Handshake\RequestVerifier;
use Ratchet\RFC6455\Handshake\ServerNegotiator;
use React\EventLoop\Loop;
use React\EventLoop\TimerInterface;
use React\Http\HttpServer;
use React\Http\Message\Response;
use React\Http\Middleware\StreamingRequestMiddleware;
use React\Socket\SocketServer as Listener;
use SplObjectStorage;

final class SocketServer
{
    private const STEP = 0.05;

    private const MAX_STEPS = 10;

    private const ROUNDS_PER_CLOCK = 5;

    private const PING_SECONDS = 5;

    private const DAY = 86400;

    private readonly ServerNegotiator $negotiator;

    private SplObjectStorage $clients;

    private array $timers = [];

    private Listener $listener;

    public function __construct(
        private readonly MatchHost $host,
        private readonly ?array $origins,
        private readonly int $maxPlayers,
        private readonly int $keepDays,
    ) {
        $this->negotiator = new ServerNegotiator(new RequestVerifier, new ResponseFactory);
        $this->clients = new SplObjectStorage;
    }

    public function listen(string $address): void
    {
        $this->listener = new Listener($address);
        $http = new HttpServer(new StreamingRequestMiddleware, $this->answer(...));
        $http->on('error', report(...));
        $http->listen($this->listener);
        $this->clean();
        $this->timers = [
            $this->keepClock(),
            Loop::addPeriodicTimer(self::PING_SECONDS, $this->dropSilent(...)),
            Loop::addPeriodicTimer(self::DAY, $this->clean(...)),
        ];
    }

    public function stop(): void
    {
        array_walk($this->timers, Loop::cancelTimer(...));
        $this->listener->close();
        foreach (iterator_to_array($this->clients, false) as $client) {
            $client->terminate();
        }
    }

    private function answer(ServerRequestInterface $request): Response
    {
        if (! $request->hasHeader('Upgrade')) {
            return Response::plaintext("Streckenstelle bereit\n");
        }
        if ($this->origins && ! in_array($request->getHeaderLine('Origin'), $this->origins, true)) {
            return new Response(Response::STATUS_FORBIDDEN);
        }
        if (count($this->clients) >= $this->maxPlayers) {
            return new Response(Response::STATUS_SERVICE_UNAVAILABLE);
        }
        $handshake = $this->negotiator->handshake($request);
        if ($handshake->getStatusCode() !== Response::STATUS_SWITCHING_PROTOCOLS) {
            return new Response($handshake->getStatusCode(), $handshake->getHeaders());
        }
        $client = new SocketClient($this->host);
        $this->clients->offsetSet($client);
        $client->stream->on('close', fn () => $this->clients->offsetUnset($client));

        return new Response(
            Response::STATUS_SWITCHING_PROTOCOLS,
            $handshake->withoutHeader('X-Powered-By')->getHeaders(),
            $client->stream,
        );
    }

    private function keepClock(): TimerInterface
    {
        $last = $this->seconds();
        $round = 0;

        return Loop::addPeriodicTimer(self::STEP, function () use (&$last, &$round) {
            $now = $this->seconds();
            $steps = min(self::MAX_STEPS, (int) floor(($now - $last) / self::STEP));
            $last = $steps === self::MAX_STEPS ? $now : $last + $steps * self::STEP;
            $this->host->advance($steps);
            if (++$round % self::ROUNDS_PER_CLOCK === 0) {
                $this->host->announce();
            }
        });
    }

    private function dropSilent(): void
    {
        foreach (iterator_to_array($this->clients, false) as $client) {
            $client->checkAlive();
        }
    }

    private function clean(): void
    {
        rescue(fn () => $this->host->removeOlderThan($this->keepDays));
    }

    private function seconds(): float
    {
        return hrtime(true) / 1e9;
    }
}
