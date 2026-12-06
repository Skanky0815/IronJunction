import { endFittings, wagonFrame } from './goods-wagon-frame';
import { wagonEndStep } from './goods-wagon-steps';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { HRMZ as H, hrmzPart, hrmzEnd } from './hrmz-spec';
export function hrmzFrame(stowed: boolean, cab = false) {
  return [
    ...runningGear(cab),
    deck(),
    hrmzPart(
      'tail-sockets',
      [-1, 1].flatMap((e) => [-1, 1].flatMap((s) => sockets(e, s, cab))),
    ),
    hrmzPart('truss', [-1, 1].flatMap(truss)),
    hrmzPart(
      'stakes',
      [-1, 1].flatMap((side) =>
        [-3.35, -1.15, 1.15, 3.35].flatMap((x) => stake(x, side, stowed)),
      ),
    ),
  ];
}
function truss(s: number) {
  return [
    tube(point(-2.7, s * 0.94, 1.04), point(0, s * 0.94, 0.58), 0.025, H.black),
    tube(point(0, s * 0.94, 0.58), point(2.7, s * 0.94, 1.04), 0.025, H.black),
    tube(point(0, s * 0.94, 0.58), point(0, s * 0.94, 1.12), 0.025, H.black),
  ];
}
function stake(x: number, s: number, stowed: boolean) {
  const y = s * 1.23;
  return [
    box(x - 0.085, y - 0.07, 1.02, 0.17, 0.14, 0.28, H.black),
    ...(stowed
      ? [box(x - 0.76, y - 0.045, 1.32, 1.52, 0.09, 0.075, 0x42493e)]
      : [
          box(x - 0.047, y - 0.045, 1.17, 0.094, 0.09, 1.52, 0x42493e),
          box(x - 0.04, y + s * 0.035 - 0.015, 1.25, 0.08, 0.03, 1.4, 0x656857),
        ]),
  ];
}

function deck() {
  return hrmzPart(
    'deck',
    Array.from({ length: 12 }, (_, i) =>
      box(
        -H.halfDeck,
        -1.23 + i * 0.205,
        1.225,
        8,
        0.198,
        0.085,
        i % 3 === 0 ? 0x827c69 : 0x756f5d,
        'platformWeatheredWood',
      ),
    ),
  );
}

function sockets(e: number, s: number, cab: boolean) {
  const x = hrmzEnd(e, cab) - e * 0.05,
    y = s * 1.21;
  return [
    box(x - 0.035, y - 0.035, 1.28, 0.07, 0.07, 0.21, H.black),
    box(x - 0.065, y - 0.055, 1.47, 0.13, 0.11, 0.02, H.black),
  ];
}

function runningGear(cab: boolean) {
  return [...wagonFrame(false), ...wagonRunningGear(H.axleBase)].map((p) => ({
    ...p,
    id: p.id.replace('g10:', 'hrmz:'),
    parent: 'hrmz',
    ...(p.id === 'g10:end:-1'
      ? {
          shapes: [...endFittings(-1, false, false), ...wagonEndStep(-1, -1)],
        }
      : {}),
    ...(cab && p.id === 'g10:end:1'
      ? {
          origin: point(p.origin.x + H.cabExtension),
          shapes: endFittings(1, false, false),
        }
      : {}),
  }));
}
