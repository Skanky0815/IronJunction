import type {
  LinkedAnswer,
  LinkedClock,
  LinkedInfo,
  LinkedServerMessage,
  LinkedStart,
} from '../shared/linked-protocol';
import { LINKED_PROTOCOL } from '../shared/linked-protocol';
import type { LineTransfer } from '../shared/linked-types';
import { SAVE_VERSION } from '../shared/save-version';
import type { Command, GameState } from '../shared/types';
import { commitment } from '../linked/session';
import { startLinkedStation } from '../linked/start';
import {
  advanceTo,
  answerOffer,
  exchange,
  type LinkedStation,
} from '../linked/station';
import { loadLinked, saveLinked } from '../persistence/linked-store';
import { applyCommand } from '../simulation/engine';
import { linkedInfo } from './linked-info';
import { linkedOutbox } from './linked-outbox';
import { linkedSocket } from './linked-socket';

type Output = {
  state(state: GameState): void;
  info(info: LinkedInfo): void;
  error(message: string): void;
};

const VERSION = `${LINKED_PROTOCOL}.${SAVE_VERSION}`;
const SAVE_INTERVAL = 2000;
const CATCH_UP = 30;
const MISSING = 'Der Spielstand dieser Partie fehlt in diesem Browser.';

export class LinkedGame {
  private game: LinkedStation | null = null;
  private code: string | null;
  private token: string;
  private clock: LinkedClock | null = null;
  private view: LineTransfer[] = [];
  private status: Pick<LinkedInfo, 'connection' | 'message'> = {
    connection: 'lost',
    message: '',
  };
  private busy = false;
  private savedAt = 0;
  private lastInfo = '';
  private outbox = linkedOutbox();
  private socket: ReturnType<typeof linkedSocket> | null = null;

  constructor(
    private start: LinkedStart,
    private output: Output,
  ) {
    this.code = start.code;
    this.token = start.token;
  }

  async open() {
    const { code, station } = this.start;
    if (code && station) await this.restore(code, station);
    this.socket = linkedSocket(this.start.server, {
      hello: () => ({
        type: 'hello',
        code: this.code,
        station: this.game?.id ?? station,
        token: this.token,
        version: VERSION,
      }),
      receive: (message) => this.receive(message),
      lost: () => this.lost(),
    });
  }

  private async restore(code: string, station: string) {
    const record = await loadLinked(code, station);
    if (!record) return;
    if (record.version !== VERSION)
      throw Error('Diese Partie stammt aus einer anderen Spielversion.');
    this.game = record.game;
    this.token = record.token;
    this.publish();
  }

  private lost() {
    this.status = {
      connection: 'lost',
      message: 'Keine Verbindung zum Server. Neuer Versuch läuft.',
    };
    this.clock = null;
    this.outbox.reset();
    if (this.game) this.publish();
    else this.output.error(this.status.message);
  }

  private end(message: string) {
    this.status = { connection: 'ended', message };
    this.clock = null;
    this.socket?.close();
    if (this.game) this.publish();
    this.output.error(message);
  }

  private receive(message: LinkedServerMessage) {
    if (message.type === 'refused') return this.end(message.message);
    if (message.type === 'view') this.view = message.transfers;
    if (message.type === 'clock') {
      this.clock = message.clock;
      if (this.game)
        this.socket!.send({ type: 'progress', tick: this.game.tick });
    }
    if (message.type === 'welcome') this.welcome(message);
  }

  private welcome(message: Extract<LinkedServerMessage, { type: 'welcome' }>) {
    if (!this.game && message.transfers.length) return this.end(MISSING);
    this.code = message.code;
    this.view = message.transfers;
    this.game ??= startLinkedStation(message.station);
    this.status = { connection: 'online', message: '' };
    this.output.error('');
    void this.save();
    this.publish();
  }

  private async save() {
    this.savedAt = Date.now();
    await saveLinked({
      code: this.code!,
      station: this.game!.id,
      token: this.token,
      version: VERSION,
      savedAt: this.savedAt,
      game: this.game!,
    });
  }

  private publish() {
    const game = this.game!;
    const { clock } = this;
    game.state.paused = !clock?.running;
    if (clock) game.state.speed = clock.speed;
    this.output.state(game.state);
    const info = linkedInfo(this.code!, game, clock, this.status);
    const key = JSON.stringify({ ...info, clock: { ...clock, tick: 0 } });
    if (key === this.lastInfo) return;
    this.lastInfo = key;
    this.output.info(info);
  }

  async step() {
    if (this.busy || !this.game || !this.clock) return;
    this.busy = true;
    try {
      await this.exchange(this.game);
      if (this.clock) this.advance(this.game, this.clock);
      if (Date.now() - this.savedAt >= SAVE_INTERVAL) await this.save();
    } catch (error) {
      this.end(error instanceof Error ? error.message : String(error));
    } finally {
      this.busy = false;
    }
  }

  private async exchange(game: LinkedStation) {
    const before = commitment(game);
    const requests = exchange(game, this.view);
    if (commitment(game) !== before) await this.save();
    const due = this.outbox.due(requests, Date.now());
    if (due.length) this.socket!.send({ type: 'requests', requests: due });
  }

  private advance(game: LinkedStation, { tick, speed }: LinkedClock) {
    if (tick <= game.tick) return this.publish();
    const end = performance.now() + CATCH_UP;
    const smooth = tick - game.tick <= 20 * speed;
    do advanceTo(game, Math.min(tick, game.tick + speed));
    while (!smooth && game.tick < tick && performance.now() < end);
    this.publish();
  }

  command(command: Command) {
    if (command.type === 'pause') return this.togglePause();
    if (command.type === 'speed')
      return this.socket?.send({
        type: 'clock',
        action: { kind: 'speed', speed: command.speed },
      });
    if (!this.game) return;
    applyCommand(this.game.state, command);
    this.savedAt = 0;
    this.publish();
  }

  private togglePause() {
    const kind = this.clock?.paused ? 'resume' : 'pause';
    this.socket?.send({ type: 'clock', action: { kind } });
  }

  answer({ id, answer }: LinkedAnswer) {
    if (!this.game) return;
    answerOffer(this.game, id, answer);
    this.savedAt = 0;
    this.publish();
  }
}
