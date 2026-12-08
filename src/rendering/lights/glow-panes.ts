import { windowPower } from './light-sources';

export const PANE_FLOATS = 8;
const SIGNAL_LAMP = 2;
type Numbers = ArrayLike<number>;
type Pane = { at: number; area: number };

function triangleArea(position: Numbers, a: number, b: number, c: number) {
  const ux = position[b * 3] - position[a * 3],
    uy = position[b * 3 + 1] - position[a * 3 + 1],
    uz = position[b * 3 + 2] - position[a * 3 + 2],
    vx = position[c * 3] - position[a * 3],
    vy = position[c * 3 + 1] - position[a * 3 + 1],
    vz = position[c * 3 + 2] - position[a * 3 + 2];
  return (
    Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2
  );
}

function paneAreas(position: Numbers, glow: Numbers, index: Numbers) {
  const panes = new Map<string, Pane>();
  for (let i = 0; i + 2 < index.length; i += 3) {
    const a = index[i],
      kind = glow[a * 4 + 3];
    if (kind < 0.5 || kind === SIGNAL_LAMP) continue;
    const key = `${glow[a * 4]}/${glow[a * 4 + 1]}/${glow[a * 4 + 2]}`,
      pane = panes.get(key) ?? { at: a, area: 0 };
    pane.area += triangleArea(position, a, index[i + 1], index[i + 2]);
    panes.set(key, pane);
  }
  return [...panes.values()];
}

export function glowPanes(
  position: Numbers,
  normal: Numbers,
  glow: Numbers,
  index: Numbers,
) {
  const lit = paneAreas(position, glow, index).filter(
      (pane) => windowPower(pane.area) > 0,
    ),
    out = new Float32Array(lit.length * PANE_FLOATS);
  lit.forEach(({ at, area }, i) => {
    const n = [0, 1, 2].map((k) => normal[at * 4 + k]),
      length = Math.hypot(n[0], n[1], n[2]) || 1;
    out.set(
      [
        glow[at * 4],
        glow[at * 4 + 1],
        glow[at * 4 + 2],
        glow[at * 4 + 3],
        n[0] / length,
        n[1] / length,
        n[2] / length,
        windowPower(area),
      ],
      i * PANE_FLOATS,
    );
  });
  return out;
}
