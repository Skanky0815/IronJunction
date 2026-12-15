import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { wagonDoorStep } from './goods-wagon-steps';
import { omkBrakePlatform } from './omk-brake-platform';
import { OMMK, ommkPart, ommkSpec, type OmmkVariant } from './ommk-spec';
export function ommkFrame(v: OmmkVariant) {
  const spec = ommkSpec(v),
    length = spec.end - spec.start;
  return [
    ommkPart('frame', [
      ...[-1, 1].flatMap((s) => [
        box(spec.start, s * 1.21 - 0.07, 0.94, length, 0.14, 0.27, OMMK.black),
        box(spec.start, s * 1.23 - 0.1, 1.18, length, 0.2, 0.045, 0x4c5145),
      ]),
      ...crossMembers(spec),
      box(spec.start, -0.19, 0.99, length, 0.38, 0.15, OMMK.black),
    ]),
    ...[-1, 1].map((e) =>
      ommkPart(
        `buffer-beam:${e}`,
        endFittings(e, false, !(spec.cab && e > 0), { x: -0.04, y: 1.3 }),
        point(e < 0 ? spec.start : spec.end),
      ),
    ),
    brakeRod(spec.end),
    ...brakeCab(spec),
    ...doorSteps(spec.high),
  ];
}
function doorSteps(high: boolean) {
  if (high) return [];
  return [-1, 1].map((side) =>
    ommkPart(`door-step:${side}`, wagonDoorStep(1.4, side, 1.5)),
  );
}
function brakeCab(spec: ReturnType<typeof ommkSpec>) {
  if (!spec.cab) return [];
  return [
    ommkPart('brake-platform', cabAccess(spec)),
    ommkPart('brake-platform-railing', cabRailings(spec)),
    ...omkBrakePlatform(true)
      .filter((part) => !part.id.endsWith('brake-platform'))
      .map((part) => ({
        ...part,
        id: part.id.replace('omk:', 'ommk:'),
        parent: 'ommk',
        origin: point(
          part.origin.x + 0.57 - (spec.high ? 0.7 : 0),
          part.origin.y,
          part.origin.z - 0.45 + (spec.high ? 0.3 : 0),
        ),
        shapes: cabShapes(part, spec.high ? -0.15 : -0.45),
      })),
  ];
}
function cabAccess(spec: ReturnType<typeof ommkSpec>) {
  const x = spec.end - 0.3;
  return [
    box(
      spec.bodyEnd - 0.05,
      -1.35,
      OMMK.cabDeck - 0.08,
      0.83,
      2.7,
      0.08,
      0x252a26,
    ),
    ...[-1, 1].flatMap((side) => cabSteps(x, side)),
  ];
}

function brakeRod(end: number) {
  return ommkPart('brake-rod', [
    tube(
      point(-2.8, 0.2, 0.73),
      point(end - 0.15, 0.2, 0.73),
      0.026,
      OMMK.black,
    ),
  ]);
}

function crossMembers(spec: ReturnType<typeof ommkSpec>) {
  return [
    ...[
      spec.start + 0.05,
      -2.25,
      0,
      2.25,
      spec.bodyEnd - 0.08,
      spec.end - 0.05,
    ].map((x) => box(x - 0.055, -1.35, 1.03, 0.11, 2.7, 0.17, OMMK.black)),
  ];
}

function cabShapes(part: Part, shift: number): Part['shapes'] {
  return part.shapes.map((shape) => {
    const s = paintCabShape(shape);
    if (!part.id.endsWith('brake-cab') || s.kind !== 'box' || s.from.z >= 1.8)
      return s;
    const bottom = OMMK.cabDeck - shift;
    return {
      ...s,
      from: point(s.from.x, s.from.y, bottom),
      size: point(s.size.x, s.size.y, s.size.z + s.from.z - bottom),
    };
  });
}

function paintCabShape(shape: Part['shapes'][number]) {
  return shape.material === 'wagonCabWood'
    ? { ...shape, color: OMMK.brown }
    : shape;
}

function cabSteps(x: number, side: number) {
  return [
    ...[0, 1].map((i) =>
      box(
        x - 0.24,
        side * (1.3 - i * 0.25) - 0.2,
        OMMK.cabStep + i * 0.3,
        0.48,
        0.4,
        OMMK.cabStepThickness,
        0x252a26,
      ),
    ),
    ...[-0.17, 0.17].map((dx) =>
      box(
        x + dx - 0.018,
        side * 1.2 - 0.018,
        OMMK.cabStep,
        0.036,
        0.036,
        1.225 - OMMK.cabStep,
        0x252a26,
      ),
    ),
  ];
}

function cabRailings(spec: ReturnType<typeof ommkSpec>) {
  const rear = spec.end + 0.065;
  return [-1, 1].flatMap((side) =>
    railSpan(point(rear, side * 0.35), point(rear, side * 1.3)),
  );
}
function railSpan(a: { x: number; y: number }, b: { x: number; y: number }) {
  const foot = OMMK.cabDeck,
    top = foot + 0.98,
    middle = foot + 0.25,
    color = 0x252a26;
  return [
    tube(point(a.x, a.y, foot), point(a.x, a.y, top), 0.022, color),
    tube(point(b.x, b.y, foot), point(b.x, b.y, top), 0.022, color),
    ...[middle, top].map((z) =>
      tube(point(a.x, a.y, z), point(b.x, b.y, z), 0.022, color),
    ),
  ];
}
