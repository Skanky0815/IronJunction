import { TOPF_PLATFORM_LENGTH, topfCab, topfRoof } from './topf-cab';
import { bareRack } from './topf-bare';
import type { Topf } from '../shared/topf';
import { point, placeAssembly, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { wagonStepAnchor } from './goods-wagon-steps';
import { OMK_CAB_DECK, omkGroundedCab } from './omk-grounded-cab';
import { tankDeckStand } from '../shared/open-wagon-stands';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1],
  iron = 0x323631,
  wood = 0x91663f,
  trim = 0x4a4b41;
const frameEnd = (t: Topf) => t.length / 2 - 0.65;
function rack(t: Topf) {
  const half = frameEnd(t),
    start = -half + 0.06,
    end = half - (t.stand === 'none' ? 0.06 : 0.93);
  const rows = Math.ceil(t.jars / 2);
  return {
    start,
    end,
    deckEnd: half - (t.stand === 'none' ? 0 : TOPF_PLATFORM_LENGTH),
    rows,
    pitch: (end - start) / rows,
    center: (start + end) / 2,
  };
}
function part(id: string, shapes: Part['shapes'], origin = point()): Part {
  return { id: 'topf:' + id, parent: 'topf', shapes, origin };
}
function endAnchors(t: Topf, end: number) {
  const x = end * frameEnd(t),
    axle = (end * t.axleBase) / 2;
  const stand = end > 0 && t.stand !== 'none';
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point(x + end * 0.65, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    ['shunter:' + end, stand ? tankDeckStand(x) : wagonStepAnchor(end, x, end)],
    ['axle:' + end, point(axle, 0, 0.5)],
    ['work:' + end, point(rack(t).center, end * 2.15, 0)],
    ...sides.flatMap((s) => [
      [`buffer:${end}:${s}`, point(x + end * 0.65, s * 0.875, 1.04)],
      [`tail:${end}:${s}`, point(x, s * 1.19, 1.65)],
      [`wheel:${end}:${s}`, point(axle, s * 0.75)],
    ]),
  ];
}
export function topfAnchors(t: Topf): Record<string, Vec3> {
  const anchors = Object.fromEntries(sides.flatMap((e) => endAnchors(t, e)));
  if (t.braked) anchors.brakemanStand = point(frameEnd(t) - 0.44, 0, 1.305);
  return anchors;
}
function adopt(p: Part): Part {
  return { ...p, id: p.id.replace(/^[^:]+:/, 'topf:'), parent: 'topf' };
}
function platformShapes(t: Topf, p: Part) {
  if (p.id.endsWith(':brake-cab')) return topfCab(t);
  if (p.id.endsWith(':brake-cab-roof')) return topfRoof(t);
  if (!p.id.endsWith(':brake-platform')) return p.shapes;
  const x = 4.14 - TOPF_PLATFORM_LENGTH;
  return [
    box(x, -1.25, 1.2, 4.215 - x, 2.5, OMK_CAB_DECK - 1.2, 0x252a26),
    ...p.shapes.slice(1),
  ];
}
function platform(t: Topf) {
  if (t.stand === 'none') return [];
  return omkGroundedCab(t.stand === 'cab')
    .filter((p) => t.braked || !p.id.endsWith(':hand-brake'))
    .map((p) => ({
      ...adopt(p),
      shapes: platformShapes(t, p),
      origin: point(p.origin.x + frameEnd(t) - 4.14, p.origin.y, p.origin.z),
    }));
}
function chassis(t: Topf, phase: number) {
  const h = frameEnd(t);
  return [
    part('frame', [
      ...(t.bare
        ? []
        : [
            box(
              -h,
              -1.28,
              1.2,
              h + rack(t).deckEnd,
              2.56,
              0.095,
              wood,
              'wagonWood',
            ),
          ]),
      ...sides.flatMap((s) => [
        box(-h, s * 1.11 - 0.065, 0.94, 2 * h, 0.13, 0.26, iron),
        box(-h, s * 1.11 - 0.09, 0.93, 2 * h, 0.18, 0.04, trim),
        box(-h, s * 1.11 - 0.09, 1.16, 2 * h, 0.18, 0.04, trim),
        box((s * t.axleBase) / 2 - 0.08, -1.1, 1.02, 0.16, 2.2, 0.18, iron),
      ]),
    ]),
    ...ends(t, h),
    ...wagonRunningGear(t.axleBase, t.braked, phase).map(adopt),
    ...platform(t),
  ];
}
function ends(t: Topf, h: number) {
  return sides.map((e) =>
    part(
      'end:' + e,
      [
        box(-0.075, -1.27, 1.17, 0.15, 2.54, 0.03, trim),
        ...endFittings(e, false, e < 0 || t.stand === 'none', 'none'),
        ...sides.map((s) =>
          tube(point(0, s * 1.19, 1.16), point(0, s * 1.19, 1.65), 0.034, trim),
        ),
      ],
      point(e * h),
    ),
  );
}
function band(a: number, b: number, z: number, top: number, color: number) {
  const vertex = (i: number, r: number, h: number) =>
    point(r * Math.cos((i * Math.PI) / 8), r * Math.sin((i * Math.PI) / 8), h);
  return Array.from({ length: 16 }, (_, i) =>
    surface(
      [
        vertex(i, a, z),
        vertex(i + 1, a, z),
        vertex(i + 1, b, top),
        vertex(i, b, top),
      ],
      color,
    ),
  );
}
const radius = (t: Topf) =>
  t.volume === 1 ? 0.535 : t.volume === 0.8 ? 0.486 : 0.465;
function vessel(t: Topf, i: number) {
  const r = radius(t);
  const z = t.sheet === '408' ? 2.095 : 1.707;
  const glaze = [0xb08250, 0xa47648, 0xb88955, 0xad7e4f, 0xa77947][i % 5];
  return [
    ...band(r * 0.9, r, 0, 0.12, 0x855937),
    ...band(r, r, 0.12, z - 0.44, glaze),
    ...band(r, r * 0.93, z - 0.44, z - 0.28, glaze),
    ...band(r * 0.93, 0.24, z - 0.28, z - 0.105, glaze),
    ...band(0.24, 0.24, z - 0.105, z, 0x855b39),
    tube(point(0, 0, z), point(0, 0, z + 0.055), 0.265, iron),
    tube(point(0, 0, z + 0.055), point(0, 0, z + 0.08), 0.213, 0x956a44),
    ...sides.flatMap((s) => [
      tube(
        point(s * 0.118, 0, z + 0.08),
        point(s * 0.118, 0, z + 0.185),
        0.056,
        trim,
      ),
      tube(
        point(s * 0.118, 0, z + 0.185),
        point(s * 0.118, 0, z + 0.21),
        0.069,
        iron,
      ),
    ]),
  ];
}
function cradles(t: Topf) {
  const { start, pitch, rows } = rack(t);
  const r = radius(t);
  return Array.from({ length: rows }, (_, i) => {
    const offset = i === 5 && t.jars === 11 ? 0 : 0.595;
    const gap = 1.165 - offset - r;
    const beam = (y: number, width: number) =>
      box(0.045, y, 2.29, pitch - 0.09, width, 0.14, wood, 'wagonWood');
    const shapes = [beam(-1.165, gap), beam(offset + r, gap)];
    if (offset) shapes.push(beam(r - offset, 2 * (offset - r)));
    return part('cradle:' + i, shapes, point(start + i * pitch));
  });
}
function vessels(t: Topf) {
  const { start, pitch } = rack(t);
  return Array.from({ length: t.jars }, (_, i) => {
    const x = start + (Math.floor(i / 2) + 0.5) * pitch;
    const y = i === 10 && t.jars === 11 ? 0 : sides[i % 2] * 0.595;
    return part('jar:' + i, vessel(t, i), point(x, y, 1.295));
  });
}
function timber(t: Topf, s: number) {
  const { start, end, pitch, rows } = rack(t),
    y = s * 1.225;
  return part('rack:' + s, [
    ...[1.4, 2.28].map((z) =>
      box(
        start - 0.05,
        y - 0.06,
        z,
        end - start + 0.1,
        0.12,
        0.17,
        wood,
        'wagonWood',
      ),
    ),
    ...Array.from({ length: rows + 1 }, (_, i) =>
      post(start + i * pitch, y, s),
    ).flat(),
  ]);
}
function post(x: number, y: number, s: number) {
  return [
    box(x - 0.055, y - 0.08, 1.295, 0.11, 0.16, 1.22, 0x735033, 'wagonWood'),
    box(x - 0.038, y + s * 0.09 - 0.012, 1.22, 0.076, 0.024, 1.29, iron),
    ...[1.48, 2.36].map((z) =>
      box(x - 0.022, y + s * 0.11 - 0.012, z, 0.044, 0.024, 0.044, 0x898273),
    ),
  ];
}
function board(x: number, s: number) {
  const y = s * 1.342;
  return [
    box(x - 1.08, y - 0.025, 1.595, 2.16, 0.05, 0.67, 0x222a26),
    ...[1.595, 2.235].map((z) =>
      box(x - 1.09, y - 0.03, z, 2.18, 0.06, 0.03, trim),
    ),
    ...sides.map((e) =>
      box(x + e * 0.98 - 0.03, s * 1.31 - 0.02, 1.43, 0.06, 0.04, 0.94, iron),
    ),
  ];
}
function boards(t: Topf) {
  return part(
    'boards',
    topfPlates(t).flatMap((p) => [...board(p.x, 1), ...board(p.reverseX!, -1)]),
  );
}
export function topfPlates(t: Topf): WagonPlate[] {
  const { center, start } = rack(t);
  const offset = (center - start) / 2;
  const plate = (
    direction: number,
    lines: string[],
    size: number,
  ): WagonPlate => ({
    x: center + direction * offset,
    reverseX: center - direction * offset,
    y: 1.374,
    z: 1.93 + 1.465 * size,
    height: 0,
    mark: null,
    ink: 0xefe3c1,
    caption: { district: '', lines, size },
  });
  const plates = [plate(-1, [t.code, t.number], 0.205)];
  if (t.sheet === '408')
    plates.push(plate(1, ['Chemische Fabrik', 'Heufeld'], 0.19));
  if (t.labOnly)
    plates.push(plate(1, ['Badische Anilin-', '& Sodafabrik'], 0.183));
  return plates;
}
function crossbars(t: Topf) {
  const { start, pitch, rows } = rack(t);
  return Array.from({ length: rows + 1 }, (_, i) =>
    part(
      'crossbar:' + i,
      [
        ...[1.4, 2.28].map((z) =>
          box(-0.042, -1.166, z, 0.084, 2.332, 0.16, wood, 'wagonWood'),
        ),
        ...sides.map((s) =>
          tube(point(0, s * 1.13, 1.3), point(0, s * 1.13, 2.49), 0.022, iron),
        ),
      ],
      point(start + i * pitch),
    ),
  );
}
export function placedTopf(t: Topf, angle = 0, phase = 0) {
  const parts: Part[] = [
    {
      id: 'topf',
      origin: point(),
      yaw: angle,
      anchors: topfAnchors(t),
      shapes: [],
    },
    ...chassis(t, phase),
    ...fittings(t),
    boards(t),
  ];
  return placeAssembly({ id: 'topf', parts }, {});
}

function fittings(t: Topf) {
  if (t.bare) return bareRack(rack(t));
  return [
    ...vessels(t),
    ...crossbars(t),
    ...cradles(t),
    ...sides.map((s) => timber(t, s)),
  ];
}
