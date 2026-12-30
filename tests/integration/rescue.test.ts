import { describe, expect, it } from 'vitest';
import { locoSteam } from '../../src/rendering/world-view-steam';
import { routeCommands } from '../../src/ui/shunting/route-pick';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { audibleLocos } from '../../src/ui/sound/loco-hearing';
import { validateSave } from '../../src/persistence/save';
import { stationKeys } from '../../src/shared/district';
import type { GameState } from '../../src/shared/types';
import { canTake } from '../../src/simulation/cab';
import { startStation } from '../../src/simulation/district';
import { applyCommand, tick } from '../../src/simulation/engine';
import { defectOf, wearsOut } from '../../src/simulation/locomotive-condition';
import { RESCUE_FEE, rescueStations } from '../../src/simulation/rescue';
import { canService } from '../../src/simulation/service';
import { rescueAhead } from '../../src/simulation/rescue-precedence';
import { vehiclePoses } from '../../src/simulation/track';
import {
  admitByHand,
  dispatchByHand,
  runUntil,
  tripOf,
} from '../helpers/rescue-by-hand';
import { unloading } from '../../src/test-levels/levels/e2e-kleinwalde-laden';
import { brokenEngine } from '../../src/test-levels/levels/lokschaden';

const of = (s: GameState, id: string) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;

function until(s: GameState, done: () => boolean, seconds = 5400) {
  s.paused = false;
  for (let i = 0; i < seconds * 20 && !done(); i++) tick(s);
  expect(done()).toBe(true);
}
const reload = (s: GameState): GameState =>
  validateSave(JSON.parse(JSON.stringify(s)));
const fees = (s: GameState) =>
  s.ledger.entries.filter((e) => e.text.startsWith('Abschlepplok'));

describe.each(stationKeys)('Abschlepplok in %s', (station) => {
  it('hat mindestens einen Nachbarn, der eine Lok schickt', () => {
    expect(rescueStations(startStation(station)).length).toBeGreaterThan(0);
  });
});

it.each(['falkenried', 'westhafen', 'lindenau', 'rosenburg'] as const)(
  'kommt in %s als Lz, ist übernehmbar und fährt zurück',
  (station) => {
    const s = startStation(station);
    s.interlockingMode = 'automatic';
    const own = Object.values(s.vehicles).find((v) => wearsOut(v))!;
    own.trouble = { defect: 'boiler', warned: [], dryMeters: 0 };
    const { id } = rescueStations(s)[0];
    applyCommand(s, { type: 'requestRescue', neighbourId: id });
    const loan = `leihlok-${id}`;
    reload(s);
    until(s, () => !s.transfers.trips.some((t) => t.locomotiveId === loan));
    expect(canTake(s, of(s, loan), loan)).toBe(true);
    reload(s);
    applyCommand(s, {
      type: 'departTransfer',
      consistId: of(s, loan).id,
      neighbourId: id,
    });
    until(s, () => !s.vehicles[loan]);
    reload(s);
    expect(fees(s)).toEqual([expect.objectContaining({ amount: -RESCUE_FEE })]);
  },
  60000,
);

it('verlangt eine liegen gebliebene Lok und schickt nur eine Abschlepplok', () => {
  const s = startStation('falkenried');
  const ask = () => {
    applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
    return s.events.at(-1)!.message;
  };
  expect(ask()).toContain('Keine deiner Loks');
  s.vehicles['lok-01'].trouble = { defect: 'dry', warned: [], dryMeters: 300 };
  ask();
  expect(ask()).toContain('bereits angefordert');
});

it('geht anderen Zügen von derselben Strecke vor, sobald sie bereit ist', () => {
  const s = brokenEngine('boiler');
  applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
  const trip = s.transfers.trips[0];
  expect(rescueAhead(s, 'anderer', trip.portalId)).toBeNull();
  s.time = trip.readyAt!;
  expect(rescueAhead(s, 'anderer', trip.portalId)).toContain('Vorrang');
  expect(rescueAhead(s, trip.consistId, trip.portalId)).toBeNull();
});

it('schleppt den Havaristen zum Nachbarn und bekommt ihn repariert zurück', () => {
  const s = brokenEngine('boiler');
  applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
  const loan = 'leihlok-westhafen';
  until(s, () => !s.transfers.trips.length);
  const dead = of(s, 'lok-01');
  const free = dead.head - s.vehicles['lok-01'].length;
  Object.assign(of(s, loan), {
    path: [{ edgeId: 'g4', direction: 1 }],
    head: free,
    speed: 0,
    target: null,
  });
  applyCommand(s, { type: 'couple', consistId: of(s, loan).id });
  expect(of(s, loan).vehicleIds).toContain('lok-01');
  applyCommand(s, {
    type: 'departTransfer',
    consistId: of(s, loan).id,
    neighbourId: 'westhafen',
  });
  until(s, () => !s.vehicles[loan]);
  until(s, () => !s.transfers.trips.length);
  expect(defectOf(s.vehicles['lok-01'])).toBeUndefined();
  expect(of(s, 'lok-01').offstage).toBeUndefined();
  const repairs = s.ledger.entries.filter((e) =>
    e.text.startsWith('Reparatur beim Nachbarn'),
  );
  expect(repairs).toHaveLength(1);
}, 60000);

it('zeigt eine liegen gebliebene Lok ohne Dampf und Klang', () => {
  const s = brokenEngine('boiler');
  const v = s.vehicles['lok-01'];
  const steam = () => locoSteam(s, v, 0, () => true);
  const at = vehiclePoses(s).find((p) => p.id === v.id)!;
  const heard = () =>
    audibleLocos(s, cabEars(at, 0)).some((l) => l.id === v.id);
  expect(steam()).toBeNull();
  expect(heard()).toBe(false);
  delete v.trouble;
  expect(steam()).not.toBeNull();
  expect(heard()).toBe(true);
});

function towed() {
  const s = brokenEngine('boiler');
  s.interlockingMode = 'automatic';
  applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
  const loan = 'leihlok-westhafen';
  until(s, () => !s.transfers.trips.length);
  const pick = { kind: 'vehicle' as const, id: 'lok-01' };
  for (const command of routeCommands(s, of(s, loan).id, pick)!)
    applyCommand(s, command);
  reload(s);
  until(s, () => of(s, loan).vehicleIds.includes('lok-01'));
  until(s, () => s.shunting.every((o) => o.status !== 'running'));
  reload(s);
  return { s, loan };
}

it.each([
  { edgeId: 'shed', points: {} },
  { edgeId: 'shedTwo', points: { W10: 'shedLead', W20: 'shedTwo' } },
])(
  'kuppelt den Havaristen per Fahrziel an und schiebt ihn nach $edgeId',
  ({ edgeId, points }) => {
    const { s, loan } = towed();
    for (const sw of s.network.switches)
      sw.active = (points as Record<string, string>)[sw.id] ?? sw.active;
    applyCommand(s, { type: 'driveToWorkshop', vehicleId: loan, edgeId });
    reload(s);
    until(s, () => !of(s, loan).journey && of(s, loan).speed === 0);
    const c = of(s, loan);
    expect(c.vehicleIds).toEqual(['lok-01', loan]);
    expect(canService(s, c, 'repair')).toContain('Loks zuerst trennen');
    applyCommand(s, { type: 'split', consistId: c.id, after: 1 });
    until(s, () => of(s, loan) !== of(s, 'lok-01'));
    expect(canService(s, of(s, 'lok-01'), 'repair')).toBeNull();
  },
  60000,
);

it('verlangt weiterhin eine Lok ohne Wagen am Versorgungsstand', () => {
  const s = startStation('falkenried');
  const c = of(s, 'lok-01');
  const wagon = Object.values(s.vehicles).find((v) => v.kind !== 'locomotive')!;
  c.vehicleIds = ['lok-01', wagon.id];
  expect(canService(s, c, 'repair')).toBe(
    'Lok ohne Wagen zum Versorgungsstand fahren.',
  );
});

function kleinwaldeWithFreePlatform() {
  const s = unloading();
  Object.assign(s.consists[0], {
    path: [{ edgeId: 'loop', direction: 1 }],
    head: 120,
    movementMode: 'shunt',
    status: 'Bereit',
  });
  return s;
}

it.each([
  {
    station: 'Falkenried',
    build: () => startStation('falkenried'),
    neighbourId: 'westhafen',
    entry: [{ signalId: 'A', edgeId: 'g0' }],
    exit: [{ signalId: 'Q1', edgeId: 'lead' }],
  },
  {
    station: 'Westhafen',
    build: () => startStation('westhafen'),
    neighbourId: 'rosenburg',
    entry: [
      { signalId: 'B', edgeId: 'p1o2' },
      { signalId: 'J', edgeId: 'p1' },
    ],
    exit: [
      { signalId: 'P1', edgeId: 'p2o4' },
      { signalId: 'D4', edgeId: 'p2e' },
    ],
  },
  {
    station: 'Kleinwalde',
    build: kleinwaldeWithFreePlatform,
    neighbourId: 'lindenau',
    entry: [{ signalId: 'A', edgeId: 'platform' }],
    exit: [{ signalId: 'P', edgeId: 'line' }],
  },
])(
  'wird im Handbetrieb in $station angemeldet und von Hand abgefertigt',
  ({ build, neighbourId, entry, exit }) => {
    const s = build();
    s.interlockingMode = 'manual';
    const own = Object.values(s.vehicles).find((v) => wearsOut(v))!;
    own.trouble = { defect: 'boiler', warned: [], dryMeters: 0 };
    applyCommand(s, { type: 'requestRescue', neighbourId });
    const loan = `leihlok-${neighbourId}`;
    const offered = () =>
      s.lineBlocks.some((l) =>
        l.offers.some((o) => o.consistId === of(s, loan).id),
      );
    expect(runUntil(s, offered, 600)).toBe(true);
    runUntil(s, () => false, 60);
    expect(of(s, loan).offstage).toBeDefined();
    expect(admitByHand(s, loan, entry)).toBe(true);
    expect(canTake(s, of(s, loan), loan)).toBe(true);
    const consistId = of(s, loan).id;
    applyCommand(s, { type: 'departTransfer', consistId, neighbourId });
    runUntil(s, () => false, 60);
    expect(tripOf(s, loan)!.waitReason).toContain('Im Stellwerk');
    expect(dispatchByHand(s, loan, exit)).toBe(true);
    reload(s);
  },
  120000,
);
