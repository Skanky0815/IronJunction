import { PANE_FLOATS } from './glow-panes';
import { LIGHT_LOOKS, WINDOW_LIGHT } from './light-sources';
import type { LightSource } from './light-sources';

export const FIELD_FLOATS = 16;
export const FIELD_SIZE = 1024;
export type FieldArea = { x: number; y: number; span: number };
type Numbers = ArrayLike<number>;

export const fieldSize = (pixelRatio: number) =>
  pixelRatio > 1.25 ? FIELD_SIZE : FIELD_SIZE / 2;

export function fieldArea(
  center: { x: number; y: number },
  half: number,
  size: number,
): FieldArea {
  const texel = (2 * half) / size;
  return {
    x: Math.floor((center.x - half) / texel) * texel,
    y: Math.floor((center.y - half) / texel) * texel,
    span: 2 * half,
  };
}

export function reaches(area: FieldArea, x: number, y: number, reach: number) {
  return (
    x + reach > area.x &&
    y + reach > area.y &&
    x - reach < area.x + area.span &&
    y - reach < area.y + area.span
  );
}

export function packLamp(out: Float32Array, at: number, s: LightSource) {
  const { color, reach, power } = LIGHT_LOOKS[s.tone];
  out.set([s.x, s.y, s.z, reach, ...color, power, 0, 0, 0, 0, 0, 0, 0, 0], at);
}

function paneRecord(pane: number[], m: Numbers, place: Numbers) {
  const [ax, ay, az, kind, nx, ny, nz, power] = pane,
    { color, reach, stand } = WINDOW_LIGHT,
    [x, y, z] = [ax + nx * stand, ay + ny * stand, az + nz * stand];
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
    reach,
    ...color,
    power,
    ax,
    ay,
    az,
    kind,
    place[0],
    place[1],
    0,
    0,
  ];
}

export function packPanes(panes: Numbers, m: Numbers, place: Numbers) {
  const count = panes.length / PANE_FLOATS,
    out = new Float32Array(count * FIELD_FLOATS);
  for (let i = 0; i < count; i++) {
    const pane = Array.prototype.slice.call(
      panes,
      i * PANE_FLOATS,
      (i + 1) * PANE_FLOATS,
    ) as number[];
    out.set(paneRecord(pane, m, place), i * FIELD_FLOATS);
  }
  return out;
}
