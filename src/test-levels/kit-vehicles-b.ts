import { applyCommand, tick } from '../simulation/engine';
import { purchasedVehicle } from '../simulation/procurement';
import { bufferStop } from '../simulation/track-markers';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from './kit';
import type { GameState, Vehicle } from '../shared/types';

export const SIDING = 'gleis';

export function siding(length: number) {
  const west = { x: 0, y: 0 },
    east = { x: length, y: 0 };
  const network = levelNetwork({ west, east }, [
    {
      id: SIDING,
      name: 'Testgleis · Abstellgleis',
      from: 'west',
      to: 'east',
      segments: straight(west, east),
    },
  ]);
  network.stopMarkers = [bufferStop(network, SIDING, 'Prellbock Ost')];
  return network;
}

export function delivered(s: GameState, models: string[]) {
  return models.map((model, index) => {
    const serial = index + 1;
    const id = 'kauf-' + serial;
    if (s.vehicles[id]) throw Error('Doppelte Fahrzeugkennung ' + id);
    s.vehicles[id] = purchasedVehicle({
      id,
      model,
      serial,
      time: s.time,
      visit: null,
      pickup: null,
    });
    return id;
  });
}

export type Motion = 'geschoben' | 'gezogen' | 'halt' | 'zug';

const CREW = ['lok-01', 'wagen-01'];

export function personnelState(motion: Motion) {
  const fleet = falkenriedFleet();
  const s = levelState(siding(300), fleetVehicles(fleet, CREW), []);
  s.vehicles['wagen-04'] = fleet['wagen-04'];
  const [sml] = delivered(s, ['Sml (Ru) · Rungenwagen']);
  const train = [...CREW, sml, 'wagen-04'];
  s.consists = [parked('c1', train, SIDING, 195, 'Bereit')];
  move(s, motion);
  return s;
}

function move(s: GameState, motion: Motion) {
  const consistId = 'c1';
  if (motion !== 'gezogen') applyCommand(s, { type: 'reverse', consistId });
  if (motion === 'zug')
    applyCommand(s, { type: 'movementMode', consistId, mode: 'train' });
  if (motion === 'halt') return;
  const distance = motion === 'gezogen' ? 230 : 100;
  applyCommand(s, { type: 'driveTo', consistId, edgeId: SIDING, distance });
  s.paused = false;
  for (let i = 0; i < 20; i++) tick(s);
  s.paused = true;
}

const UNCOUPLING_AT = { climb: 0, walk: 0.5, duck: 0.75, couple: 4.5 };

export function uncouplingState(phase: keyof typeof UNCOUPLING_AT) {
  const s = personnelState('halt');
  applyCommand(s, { type: 'split', consistId: 'c1', after: 1 });
  const walk = s.consists[0].uncoupling!.walk / 1.2;
  const seconds =
    phase === 'climb'
      ? 1
      : phase === 'walk'
        ? 2 + walk / 2
        : 2 + walk + UNCOUPLING_AT[phase];
  s.paused = false;
  for (let i = 0; i < seconds * 20; i++) tick(s);
  s.paused = true;
  return s;
}

export function locoLadderState() {
  const s = personnelState('halt');
  const c = s.consists[0];
  applyCommand(s, {
    type: 'split',
    consistId: c.id,
    after: c.vehicleIds.length - 1,
  });
  const u = c.uncoupling!;
  const home = 2 + u.walk / 1.2 + 1.5 + 5 + 1.5 + u.back / 1.2;
  s.paused = false;
  for (let i = 0; i < (home + 1.3) * 20; i++) tick(s);
  s.paused = true;
  return s;
}

const SHUNTING_LOCOS = [
  'Preußische T 3',
  'Preußische T 11',
  'Preußische G 3',
  'Preußische G 8.1',
  'Preußische P 8',
  'Preußische S 9',
];

export function locoSlotsState() {
  const s = levelState(siding(200), [], []);
  let head = 30;
  s.consists = SHUNTING_LOCOS.map((model, i) => {
    const v = purchasedVehicle({
      id: `rangierlok-${i + 1}`,
      model,
      serial: i + 1,
      time: 0,
      visit: null,
      pickup: null,
    });
    s.vehicles[v.id] = v;
    head += v.length + 8;
    const c = parked(`c${i + 1}`, [v.id], SIDING, head, 'Bereit');
    return { ...c, movementMode: 'shunt' as const };
  });
  return s;
}

export function fleetVehicles(fleet: Record<string, Vehicle>, ids: string[]) {
  return ids.map((id) => fleet[id]);
}
