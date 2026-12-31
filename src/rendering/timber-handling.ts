import { boardRow } from './cargo-boards';
import { point, type PlacedPart } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { roundLog } from './round-log';
import { guide, plank } from './loading-skids';

const start = 1.48;
const end = 3.65;
const half = 1.85;
const radius = 0.21;
const sides = [-1, 1];
export type Timber = 'boards' | 'logs';
export const isTimber = (goods: string): goods is Timber =>
  goods === 'logs' || goods === 'boards';

export function timberSkids(rise: number): PlacedPart {
  return {
    id: 'timber:skids',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: sides.flatMap((s) => plank(s * 1.14, rise, start, end)),
  };
}

export function boardStack(fill: number) {
  return [
    ...sides.map((s) =>
      box(s * 1.22 - 0.09, -0.49, 0, 0.18, 0.98, 0.14, 0x765437, 'timber'),
    ),
    ...Array.from({ length: 4 }, (_, layer) =>
      boardRow(2 * half, 0.93, 3, 0.14 + layer * 0.13, 0.13),
    )
      .flat()
      .slice(0, Math.ceil(fill * 12)),
  ];
}

function log(spin: number) {
  const edge = (x: number, r: number, a = spin) =>
    point(x, r * Math.sin(a), r * Math.cos(a));
  return [
    ...roundLog(-half, half, 0, 0, radius),
    ...sides.map((s) =>
      tube(
        edge(s * (half + 0.022), 0.015),
        edge(s * (half + 0.022), 0.15),
        0.012,
        0x65412b,
      ),
    ),
    ...[0, 2.1, 4.2].map((a) =>
      tube(
        edge(-1.6, radius - 0.009, spin + a),
        edge(1.6, radius - 0.009, spin + a + 0.15),
        0.018,
        0x4f3826,
      ),
    ),
  ];
}

function phase(t: number, a: number, b: number) {
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

function timberPose(goods: Timber, rise: number, f: number) {
  if (goods === 'boards') {
    const h =
      1.1 + (rise - 1.1) * (1 - phase(f, 0, 0.32)) - 0.44 * phase(f, 0.8, 1);
    return { y: 1.75 + 2.45 * f, h, hand: h + 0.05, spin: 0 };
  }
  const slope = Math.atan2(rise, end - start);
  const travel = (f * (end - start - 0.18)) / Math.cos(slope);
  const y = start + travel * Math.cos(slope) + radius * Math.sin(slope);
  const h = rise - travel * Math.sin(slope) + radius * Math.cos(slope);
  return { y, h, hand: h + 0.1, spin: travel / radius };
}

function handHeight(hand: number, startHeight: number, t: number) {
  const grip = Math.min(1.83, Math.max(0.44, hand));
  const ready = Math.min(1.83, startHeight);
  return (
    grip + (1 - grip) * phase(t, 0.61, 0.71) + (ready - 1) * phase(t, 0.89, 1)
  );
}

export function timberMotion(
  goods: Timber,
  elapsed: number,
  loading: boolean,
  z: number,
  rise: number,
) {
  const u = (elapsed % 8) / 8;
  const t = loading ? 1 - u : u;
  const f = phase(t, 0.05, 0.59);
  const back = phase(t, 0.65, 0.97);
  const { y, h, hand, spin } = timberPose(goods, rise, f);
  const height = handHeight(hand, timberPose(goods, rise, 0).hand, t);
  const feet = Math.max(1.91, y) * (1 - back) + 1.91 * back;
  const stride = (f + back) * 6 * Math.PI;
  const parts = sides.flatMap((s) =>
    guide(
      point(s * (half + 0.49), feet, z),
      height,
      s * stride,
      0.125,
      s * Math.max(0, 1.91 - y),
    ),
  );
  if (t < 0.66) parts.push(timberPiece(goods, y, z + h, spin));
  return parts;
}

function timberPiece(
  goods: Timber,
  y: number,
  z: number,
  spin: number,
): PlacedPart {
  return {
    id: 'timber:' + goods,
    origin: point(),
    position: point(0, y, z),
    angle: 0,
    shapes: goods === 'logs' ? log(spin) : boardRow(2 * half, 0.31, 1, 0, 0.13),
  };
}
