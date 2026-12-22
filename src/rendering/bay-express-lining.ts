import { BAVARIAN_LINING } from './bavarian-lining';
import { point } from './modular/assembly';
import { surface } from './platform-primitives';

type Pane = { x: number; width: number };
const stroke = 0.019;
export const black = 0x101112;
export const white = BAVARIAN_LINING;
const inset = 0.065;
export function outline(
  y: number,
  left: number,
  right: number,
  bottom: number,
  top: number,
  radius: number,
  arch = false,
) {
  const corners = [
    [left + radius, bottom + radius, Math.PI],
    [right - radius, bottom + radius, 1.5 * Math.PI],
    [right - radius, top - radius, 0],
    [left + radius, top - radius, 0.5 * Math.PI],
  ];
  const path = arcs(corners, y, radius);
  if (arch)
    path.splice(
      0,
      6,
      [point(left, y, bottom), point(left + stroke, y, bottom)],
      [point(right, y, bottom), point(right - stroke, y, bottom)],
    );
  return segments(path, y, arch);
}
function arcs(corners: number[][], y: number, radius: number) {
  return corners.flatMap(([x, z, start]) =>
    [0, 1, 2].map((i) => {
      const a = start + (i * Math.PI) / 4;
      const at = (r: number) =>
        point(x + r * Math.cos(a), y, z + r * Math.sin(a));
      return [at(radius), at(radius - stroke)];
    }),
  );
}
function segments(
  path: ReturnType<typeof point>[][],
  y: number,
  arch: boolean,
  color = white,
) {
  return path
    .map(([outer, inner], i) => {
      const next = path[(i + 1) % path.length];
      const ring =
        outer === next[0]
          ? [outer, next[1], inner]
          : [outer, next[0], next[1], inner];
      return surface(y > 0 ? ring.toReversed() : ring, color);
    })
    .slice(arch ? 1 : 0);
}

export function bayDoorLines(end: number, side: number) {
  const x = -end * 0.34,
    y = side * 0.04;
  return [
    ...outline(y, x - 0.265, x + 0.265, 2.1, 3.21, 0.075),
    ...outline(y, x - 0.264, x + 0.264, 1.42, 2.015, 0.075),
  ];
}

function lowerPanel(y: number, left: number, right: number, sill: number) {
  const bottom = 1.4,
    top = sill - 0.08,
    r = 0.085;
  const corners = [
    [left + inset + r, bottom + r, Math.PI],
    [right - inset - r, bottom + r, 1.5 * Math.PI],
    [right - inset - r, top - r, 0],
    [left + inset + r, top - r, 0.5 * Math.PI],
  ];
  const path = arcs(corners, y, r);
  const frame = [
    point(left, y, 1.37),
    point(right, y, 1.37),
    point(right, y, sill),
    point(left, y, sill),
  ];
  const surround = path.map(([edge], i) => [frame[Math.floor(i / 3)], edge]);
  return [...segments(surround, y, false, black), ...segments(path, y, false)];
}

export function bayPanelLines(
  panes: Pane[],
  end: number,
  y: number,
  sill: number,
  top: number,
) {
  const face = y + Math.sign(y) * 0.014;
  const z = sill + 0.022;
  const link = windowLink(face, z);
  return panes.flatMap(({ x, width }, i) => {
    const left = i ? (panes[i - 1].x + x) / 2 : -end;
    const right = i + 1 < panes.length ? (panes[i + 1].x + x) / 2 : end;
    const span = width / 2 + 0.065;
    return [
      ...lowerPanel(face, left, right, sill),
      ...outline(face, x - span, x + span, z, top + 0.073, 0.088, true),
      link(left, x - span),
      link(x + span, right),
    ];
  });
}

function windowLink(face: number, z: number) {
  return (a: number, b: number) => {
    const corners = [
      point(a, face, z),
      point(b, face, z),
      point(b, face, z + stroke),
      point(a, face, z + stroke),
    ];
    return surface(face > 0 ? corners.toReversed() : corners, white);
  };
}
