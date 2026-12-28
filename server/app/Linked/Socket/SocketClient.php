<?php

namespace App\Linked\Socket;

use App\Linked\Connection;
use App\Linked\MatchHost;
use App\Linked\Peer;
use App\Linked\Refusal;
use Ratchet\RFC6455\Messaging\CloseFrameChecker;
use Ratchet\RFC6455\Messaging\Frame;
use Ratchet\RFC6455\Messaging\FrameInterface;
use Ratchet\RFC6455\Messaging\MessageBuffer;
use Ratchet\RFC6455\Messaging\MessageInterface;
use React\Stream\CompositeStream;
use React\Stream\DuplexStreamInterface;
use React\Stream\ThroughStream;
use Throwable;

final class SocketClient implements Peer
{
    private const MAX_PAYLOAD = 1024 * 1024;

    public readonly DuplexStreamInterface $stream;

    private readonly ThroughStream $output;

    private readonly Connection $connection;

    private bool $alive = true;

    public function __construct(MatchHost $host)
    {
        $input = new ThroughStream;
        $this->output = new ThroughStream;
        $this->stream = new CompositeStream($this->output, $input);
        $this->connection = $host->connect($this);
        $buffer = new MessageBuffer(
            new CloseFrameChecker,
            $this->receive(...),
            $this->control(...),
            maxMessagePayloadSize: self::MAX_PAYLOAD,
            maxFramePayloadSize: self::MAX_PAYLOAD,
        );
        $input->on('data', $buffer->onData(...));
        $this->stream->on('close', $this->connection->leave(...));
    }

    public function send(array $message): void
    {
        $this->write(json_encode(
            $message,
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR,
        ), Frame::OP_TEXT);
    }

    public function close(int $code = Frame::CLOSE_NORMAL): void
    {
        $this->write(pack('n', $code), Frame::OP_CLOSE);
        $this->output->end();
    }

    public function terminate(): void
    {
        $this->stream->close();
    }

    public function checkAlive(): void
    {
        if (! $this->alive) {
            $this->terminate();

            return;
        }
        $this->alive = false;
        $this->write('', Frame::OP_PING);
    }

    private function receive(MessageInterface $message): void
    {
        if (! $this->output->isWritable()) {
            return;
        }
        try {
            $this->connection->receive($this->decode($message->getPayload()));
        } catch (Refusal $refusal) {
            $this->refuse($refusal->getMessage());
        } catch (Throwable $error) {
            report($error);
            $this->refuse('Die Nachricht konnte nicht verarbeitet werden.');
        }
    }

    private function decode(string $payload): object
    {
        $message = json_decode($payload);

        return is_object($message) ? $message : throw new Refusal('Ungültige Nachricht.');
    }

    private function refuse(string $reason): void
    {
        $this->send(['type' => 'refused', 'message' => $reason]);
        $this->close();
    }

    private function control(FrameInterface $frame): void
    {
        match ($frame->getOpcode()) {
            Frame::OP_CLOSE => $this->close($this->closeCode($frame)),
            Frame::OP_PING => $this->write($frame->getPayload(), Frame::OP_PONG),
            Frame::OP_PONG => $this->alive = true,
            default => null,
        };
    }

    private function closeCode(FrameInterface $frame): int
    {
        $payload = $frame->getPayload();

        return strlen($payload) >= 2 ? unpack('n', $payload)[1] : Frame::CLOSE_NORMAL;
    }

    private function write(string $payload, int $opcode): void
    {
        if ($this->output->isWritable()) {
            $this->output->write((new Frame($payload, true, $opcode))->getContents());
        }
    }
}
