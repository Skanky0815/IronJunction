import { gwl } from '../shared/bay-local-spec';
import { gwlStand } from '../shared/shunter-platforms';
import { localParts } from './bay-local';
import { vanParts, postLabels } from './bay-post';
import { bayGreen as green } from './bay-express';
import { black, outline } from './bay-express-lining';
import { placeAssembly, point as p, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { sideWallWithOpening } from './wagon-glass';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { expressParcel } from './cargo-parcel';
import { luggageCrate } from './luggage-crate';
import { mountLocal } from './bay-local-motion';
import { coachPalette } from './compartment-coach-drawing';
import type { MaterialPalette } from './coal-materials';
import { Container } from './scene';

const { part, frame, platform, entryGate, platformBrake } = localParts;
const { pane, windowBars, roof, endWall, passage, pediment } = vanParts;
const { half, base } = gwl,
  reach = gwl.length / 2,
  beam = reach - 0.65;
const ends = [-1, 1],
  lamps = [-2.52, 2.52],
  iron = 0x343632;

function wall(s: number) {
  return part('gwl:side:' + s, [
    ...sideWallWithOpening(
      {
        at: s * 1.41 - 0.04,
        depth: 0.08,
        from: -half,
        to: half,
        bottom: 1.15,
        top: 3.21,
        color: green,
        material: 'coachPaint',
      },
      [
        pane(-2.22, 0.27),
        { from: -0.75, to: 0.75, bottom: 1.15, top: 3.11 },
        pane(2.22, 0.27),
      ],
    ),
    ...ends.flatMap((e) => wing(e, s)),
    box(-2.49, s * 1.52 - 0.073, 3.105, 3.4, 0.146, 0.075, iron),
    box(-2.49, s * 1.52 - 0.06, 1.144, 3.4, 0.12, 0.052, black),
    box(-0.75, s * 1.408 - 0.06, 1.15, 1.5, 0.12, 0.064, iron),
    ...[-0.71, 0.71].map((x) =>
      tube(p(x, s * 1.39, 1.14), p(x, s * 1.58, 0.84), 0.022, black),
    ),
    box(-0.76, s * 1.58 - 0.105, 0.811, 1.52, 0.21, 0.046, iron),
  ]);
}
function wing(e: number, s: number) {
  const y = s * 1.458,
    x = e * 2.22;
  const field = (a: number, b: number, z: number, top: number) =>
    outline(y, e > 0 ? a : -b, e > 0 ? b : -a, z, top, 0.035);
  return [
    ...windowBars(s, x, 1.455, 0.27),
    ...field(0.843, 1.89, 1.201, 3.126),
    ...field(1.944, 2.495, 1.201, 2.043),
    ...field(2.548, 2.837, 1.201, 3.126),
    box(e * (half - 0.026) - 0.026, y - 0.02, 1.14, 0.052, 0.04, 2.06, black),
    box(x - 0.3, y - 0.012, 2.055, 0.6, 0.024, 0.052, black),
    box(x - 0.29, y - 0.012, 3.05, 0.58, 0.024, 0.069, 0xe2dfcc),
  ];
}
function slider(s: number) {
  const y = s * 1.524 - 0.035;
  return part('load:' + s, [
    box(-0.824, y, 1.186, 1.648, 0.07, 1.922, green, 'coachPaint'),
    ...ends.flatMap((e) => [
      ...outline(
        s * 1.565,
        e > 0 ? 0.027 : -0.769,
        e > 0 ? 0.769 : -0.027,
        1.25,
        3.04,
        0.077,
      ),
      box(e * 0.802 - 0.023, s * 1.559 - 0.02, 1.185, 0.046, 0.04, 1.92, iron),
      box(e * 0.65 - 0.078, s * 1.56 - 0.03, 1.195, 0.156, 0.06, 0.075, black),
    ]),
    tube(p(0.704, s * 1.608, 1.46), p(0.704, s * 1.608, 1.88), 0.019, black),
    ...[1.46, 1.88].map((z) =>
      box(0.677, s * 1.58 - 0.04, z, 0.054, 0.08, 0.042, iron),
    ),
    box(0.705, s * 1.588 - 0.022, 1.664, 0.187, 0.044, 0.052, black),
  ]);
}
function anchors() {
  const a: Record<string, Vec3> = { 'cargo:luggage': p(0, 0, 1.214) };
  lamps.forEach((x, i) => (a['lamp:' + i] = p(x, 0, 3.39)));
  for (const e of ends) {
    a['axle:' + e] = p((e * base) / 2, 0, 0.5);
    a['coupling:' + e] = p(
      e * (reach - COUPLING_PIVOT_INSET),
      0,
      COUPLING_PIN_Z,
    );
    a['couplingTrigger:' + e] = p(e * reach, 0, COUPLING_PIN_Z);
    a['gangway:' + e] = p(e * (reach - 0.2), 0, 1.26);
    a['door:' + e] = p(e * half, 0, 1.214);
    a['shunter:' + e] = gwlStand(e);
    a['loading:0:' + e] = p(0, e * 1.45, 1.214);
    a['tailDisc:' + e] = p(e * reach, e * 0.875, 1.04);
    for (const s of ends) {
      const k = e + ':' + s;
      a['buffer:' + k] = p(e * reach, s * 0.875, 1.04);
      a['wheel:' + k] = p((e * base) / 2, s * 0.7175, 0);
      a['tail:' + k] = p(e * beam, s * 1.29, 2.1);
      a['boarding:' + k] = p(e * (half + 0.4), s * 1.295, 1.205);
      a['step:' + k] = p(e * (half + 0.4), s * 1.57, 0.564);
      a['gate:' + k] = p(e * (beam - 0.035), s * 1.295, 2.13);
    }
  }
  return a;
}
export function placedGwl(yaw: number, inside: boolean, loaded = false) {
  const parts = [
    { id: 'local', origin: p(), yaw, shapes: [], anchors: anchors() },
    ...frame(beam, 0, base),
    platformBrake(beam),
    part('floor', [
      box(-half, -1.37, 1.153, 2 * half, 2.74, 0.061, 0x93633b, 'timber'),
    ]),
    ...ends.flatMap((e) => [
      ...platform(e, half, beam),
      ...ends.map((s) => entryGate(e, s, half, beam)),
      wall(e),
      slider(e),
      endWall(e * (half - 0.04), e, 0.42),
      passage(e, e * (half - 0.04), 0.42),
      part('gable:' + e, [pediment(e * half)]),
    ]),
    ...(loaded ? expressLoad() : []),
    ...(inside ? [] : [roof(beam + 0.089, lamps)]),
  ];
  return placeAssembly({ id: 'gwl', parts }, {});
}
export function createGwl(
  materials: MaterialPalette,
  angle: number,
  flat: boolean,
  inside: boolean,
  number?: string,
) {
  const car = new Container({ label: 'local:gwl' });
  const parts = placedGwl(angle, inside, true).filter(
    (p) => number === undefined || !p.id.startsWith('local:hook:'),
  );
  mountLocal(car, parts, coachPalette(materials), flat);
  for (const s of ends)
    postLabels(car, angle, flat, s, number ?? '18 762', 1.36);
  return car;
}

function expressLoad() {
  return [-0.86, 0.01].flatMap((x, i) =>
    [-1.02, 0.4].map((y, j) =>
      part(
        'parcels:' + (2 * i + j),
        [
          ...luggageCrate('medium'),
          ...expressParcel(0.08, 0.04, 0.62),
          ...expressParcel(0.12, 0.04, 1.04),
        ],
        p(x, y, 1.214),
      ),
    ),
  );
}
