import { beforeEach, expect, it, vi } from 'vitest';
import { LinkedGame } from '../../src/workers/linked-game';
import { linkedSocket } from '../../src/workers/linked-socket';
import { loadLinked, saveLinked } from '../../src/persistence/linked-store';
import { startLinkedStation } from '../../src/linked/start';
import {
  LINKED_PROTOCOL,
  type LinkedClock,
} from '../../src/shared/linked-protocol';
import { SAVE_VERSION } from '../../src/shared/save-version';

vi.mock('../../src/workers/linked-socket', () => ({ linkedSocket: vi.fn() }));
vi.mock('../../src/persistence/linked-store', () => ({
  loadLinked: vi.fn(),
  saveLinked: vi.fn(),
}));

const code = 'ABCDEF';
const station = 'westhafen';
const partner = 'falkenried';
const version = LINKED_PROTOCOL + '.' + SAVE_VERSION;
const welcome = {
  type: 'welcome',
  code,
  station,
  partner,
  transfers: [],
} as const;

const clock: LinkedClock = {
  tick: 0,
  running: false,
  paused: false,
  speed: 1,
  partnerJoined: false,
  partnerOnline: false,
  own: { resume: false, speed: null },
  partner: { resume: false, speed: null },
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(saveLinked).mockResolvedValue('saved');
});

async function open() {
  const socket = { send: vi.fn(), close: vi.fn() };
  vi.mocked(linkedSocket).mockReturnValue(socket);
  const output = { state: vi.fn(), info: vi.fn(), error: vi.fn() };
  const game = new LinkedGame(
    { code, station: null, token: 'new', server: 'local' },
    output,
  );
  await game.open();
  const [, handlers] = vi.mocked(linkedSocket).mock.calls[0];
  handlers.receive({ ...welcome, transfers: [] });
  handlers.receive({ type: 'clock', clock });
  return { game, socket, output, handlers };
}

it('holt beim Beitritt mit Code auch ohne Bahnhof den gespeicherten Stand und Schlüssel', async () => {
  const saved = startLinkedStation(station);
  saved.tick = 123;
  vi.mocked(loadLinked).mockResolvedValue({
    code,
    station,
    version,
    token: 'old',
    savedAt: 100,
    game: saved,
  });
  const { game, handlers } = await open();
  expect(loadLinked).toHaveBeenCalledWith(code, null);
  expect(handlers.hello()).toMatchObject({
    station,
    token: 'old',
    hasState: true,
  });
  await game.step();
  expect(vi.mocked(saveLinked).mock.calls[0][0].game.tick).toBe(123);
});

it('stoppt bei einem Fehler der ersten Speicherung', async () => {
  vi.mocked(saveLinked).mockRejectedValueOnce(Error('Speicher voll'));
  const { game, socket, output } = await open();
  await game.step();
  expect(output.error).toHaveBeenCalledWith('Speicher voll');
  expect(socket.close).toHaveBeenCalledOnce();
  expect(output.info).not.toHaveBeenCalledWith(
    expect.objectContaining({ connection: 'online' }),
  );
});

it('sendet keine Zusage, wenn sie nicht gespeichert werden konnte', async () => {
  const { game, socket, handlers } = await open();
  handlers.receive({
    type: 'view',
    transfers: [
      {
        id: 'fahrt',
        from: partner,
        to: station,
        phase: 'offered',
        revision: 1,
        order: 0,
        arrivesAt: null,
        train: {
          train: { category: 'Üb', number: 1 },
          vehicles: [],
          cargo: [],
          seconds: 60,
        },
      },
    ],
  });
  await game.step();
  game.answer({ id: 'fahrt', answer: 'accept' });
  vi.mocked(saveLinked).mockRejectedValueOnce(Error('Speicher voll'));
  await game.step();
  expect(socket.send).not.toHaveBeenCalledWith(
    expect.objectContaining({ type: 'requests' }),
  );
  expect(socket.close).toHaveBeenCalledOnce();
});
