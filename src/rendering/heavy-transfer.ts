import { rollerHeight, rollerRun } from './steel-rollers';
import { point as p, type PlacedPart } from './modular/assembly';
import { type FlatDeck, deckSupports } from './cargo-deck';
import { engine, sections, straps } from './industrial-load';
import { roadTruck } from './road-truck-load';
import { box } from './platform-primitives';
import { bridge, gantry, yoke, freightPart } from './transfer-gantry';
import { placedPersonnel } from './personnel-model';
import { seatedSoldierPose, brakemanPose } from './personnel-poses';

type Freight = 'Schienen' | 'Stahlprofile' | 'Maschinen' | 'Größere Fahrzeuge';
const yard = 4.65;
const wood = 0x916a45;
const sides = [-1, 1];
const looseMachine = machineShapes(false);
const tiedMachine = machineShapes(true);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function smooth(t: number, start: number, end: number) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

export function heavyTransfer(
  goods: Freight,
  elapsed: number,
  loading: boolean,
  rise: number,
  halfLength = goods === 'Schienen' ? 7.1 : 4.4,
  facing = 1,
  moving = true,
): PlacedPart[] {
  const progress = loading ? clamp(elapsed / 24) : 1 - clamp(elapsed / 24);
  if (goods === 'Größere Fahrzeuge')
    return truckTransfer(progress, halfLength, rise, facing);
  const machine = goods === 'Maschinen';
  const rails = goods === 'Schienen';
  const deck = deckFor(halfLength);
  const metal = machine ? null : sections(deck, rails, 1);
  const travel = machine ? 0 : 2.52 * (smooth(progress, 0, 0.125) - 1);
  const phase = machine ? progress : Math.max(0, (progress - 0.125) / 0.875);
  const units = liftPlan(machine, rails, halfLength, rise, phase);
  return craneCycle(deck, units, phase, metal, rails, rise, travel, moving);
}
function craneCycle(
  deck: FlatDeck,
  units: Lift[],
  phase: number,
  metal: PlacedPart['shapes'] | null,
  rails: boolean,
  rise: number,
  travel: number,
  moving: boolean,
) {
  const machine = !metal;
  const { halfLength } = deck;
  const index = Math.min(units.length - 1, Math.floor(phase * units.length));
  const nextX = units[index + 1]?.x ?? units[index].x;
  return [
    ...gantry(
      halfLength + 0.5,
      !machine && moving ? units[index].t : undefined,
    ),
    ...supports(deck, rise, machine, rails, phase),
    ...(machine ? [] : rollerRun(halfLength, yard, travel)),
    ...units.map((unit, i) => {
      const shapes = metal ?? (unit.t > 0.8 ? tiedMachine : looseMachine);
      const at = loadPoint(unit);
      at.x += travel;
      return freightPart('load:' + i, at, shapes);
    }),
    ...hoist(units[index], nextX, machine, halfLength),
  ];
}
function deckFor(halfLength: number): FlatDeck {
  return {
    halfLength,
    halfWidth: 1.16,
    floor: 0,
    supports: sides.map((d) => d * halfLength * 0.85).concat(0),
  };
}
function liftPlan(
  machine: boolean,
  rails: boolean,
  halfLength: number,
  rise: number,
  progress: number,
) {
  const count = machine
    ? Math.max(1, Math.floor((halfLength * 2) / 3.26))
    : rails
      ? 3
      : 2;
  return Array.from({ length: count }, (_, i) => ({
    x: machine ? halfLength * ((2 * i + 1) / count - 1) : 0,
    deck: machine
      ? rise + (halfLength > 5 ? 0.12 : 0)
      : rise + 0.1 + i * (rails ? 0.16 : 0.245),
    ground: machine
      ? 0.15
      : rollerHeight + (count - i - 1) * (rails ? 0.16 : 0.245),
    t: clamp(progress * count - i),
  }));
}
type Lift = { x: number; ground: number; deck: number; t: number };
function loadPoint({ x, ground, deck, t }: Lift) {
  const high = Math.max(3.9, deck + 1.85);
  const z =
    ground +
    (high - ground) * smooth(t, 0.1, 0.29) -
    (high - deck) * smooth(t, 0.52, 0.73);
  return p(x, yard * (1 - smooth(t, 0.29, 0.52)), z);
}

function hoist(unit: Lift, nextX: number, machine: boolean, l: number) {
  const { t } = unit;
  const load = loadPoint(unit);
  const height = machine ? 1.98 : 0.84;
  const returning = smooth(t, 0.83, 0.98);
  const x = unit.x + (nextX - unit.x) * returning;
  const y = load.y + yard * returning;
  const lift = 1 - smooth(t, 0.01, 0.095) + smooth(t, 0.75, 0.83);
  const z = load.z + height + (6.14 - load.z - height) * lift;
  return [
    ...bridge(x, y, z + 0.095),
    yoke(p(x, y, z), machine ? 1 : l * 0.56, height, t >= 0.095 && t <= 0.75),
  ];
}

function machineShapes(secured: boolean) {
  return [
    ...sides.map((d) => box(d - 0.1, -1.1, 0, 0.2, 2.2, 0.12, wood, 'timber')),
    ...engine(0, 0.12, secured),
  ];
}

function runners(l: number) {
  return sides.map((d) =>
    box(-l, d * 0.88 - 0.145, 0, 2 * l, 0.29, 0.12, wood, 'timber'),
  );
}

function supports(
  deck: FlatDeck,
  rise: number,
  machine: boolean,
  rails: boolean,
  t: number,
) {
  const l = deck.halfLength;
  const base = machine
    ? l > 5
      ? runners(l)
      : []
    : deckSupports({ ...deck, floor: 0.1 }, (id, shapes) => ({
        id,
        shapes,
        origin: p(),
      })).shapes;

  return [
    ...(machine ? [freightPart('bearers', p(0, yard), stockyard(l))] : []),
    ...(base.length ? [freightPart('supports', p(0, 0, rise), base)] : []),
    ...(!machine && t > 0.94
      ? [freightPart('ties', p(0, 0, rise + 0.1), straps(deck, rails))]
      : []),
  ];
}

function truckTransfer(
  progress: number,
  l: number,
  rise: number,
  facing: number,
) {
  const n = Math.max(1, Math.floor((2 * l) / 5.15));
  const pad = l > 5 ? 0.12 : 0;
  const z = rise + pad;
  const angle = facing < 0 ? Math.PI : 0;
  const start = l + 2.35;
  const trucks = rollingVehicles(progress, l, facing, z, n, start);
  return [
    freightPart('ramp', p(-start * facing, 0, z), endRamp(n, z, pad), angle),
    ...(pad ? [freightPart('runners', p(0, 0, rise), runners(l))] : []),
    ...trucks,
    ...guide(-(start + 0.6) * facing, z, progress * n),
  ];
}

function endRamp(n: number, z: number, pad: number) {
  const length = n * 5.52 + 0.55;
  return [
    box(-length, -1.9, -z - 0.06, length, 3.8, z - 0.08, 0x897d6d, 'stone'),
    box(-length, -1.9, -0.14, length, 3.8, 0.14, 0xa99d87, 'paving'),
    ...sides.flatMap((d) => [
      box(-length, 1.84 * d - 0.06, 0, length, 0.12, 0.19, 0x766c5b, 'stone'),
      box(
        -0.12,
        d * 0.82 - 0.34,
        -Math.max(pad, 0.055),
        2.47,
        0.68,
        Math.max(pad, 0.055),
        wood,
        'timber',
      ),
      box(-0.12, d * 1.14 - 0.03, 0, 2.47, 0.06, 0.05, 0x3e4038, 'iron'),
    ]),
  ];
}
function stockyard(l: number) {
  return sides.map((d) =>
    box(-l, d * 0.78 - 0.09, 0, 2 * l, 0.18, 0.15, wood, 'timber'),
  );
}
function rollingVehicles(
  progress: number,
  l: number,
  facing: number,
  z: number,
  n: number,
  start: number,
) {
  const angle = facing < 0 ? Math.PI : 0;
  return Array.from({ length: n }, (_, i) => {
    const t = clamp(progress * n - i);
    const stop = l * (1 - (2 * i + 1) / n);
    const x =
      stop - (stop + start + 3 + i * 5.52) * (1 - smooth(t, 0.07, 0.87));
    const shapes = roadTruck(0, 0, (stop - x) / 0.43, t > 0.92);
    const truck = freightPart('truck:' + i, p(x * facing, 0, z), shapes, angle);
    if (t <= 0 || t >= 1) return [truck];
    return [truck, ...driver(x, facing, z, angle)];
  }).flat();
}

function guide(x: number, z: number, phase: number) {
  const pose = brakemanPose();
  const sign = Math.sin(phase * Math.PI * 8);
  pose.elbows[1] = p(0.16, 0.42, 1.42);
  pose.hands[1] = p(0.16, 0.42 + 0.19 * sign, 1.72 - 0.07 * sign * sign);
  return placedPersonnel('brakeman', p(x, 1.51, z), -Math.PI / 2, pose);
}

function driver(x: number, facing: number, z: number, angle: number) {
  const at = p((x + 0.48) * facing, 0.42 * facing, z);
  return placedPersonnel('driver', at, angle, seatedSoldierPose(1.035)).filter(
    (q) => !q.id.includes(':leg:') && !q.id.includes(':boot:'),
  );
}
