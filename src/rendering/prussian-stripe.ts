import { panelInset, tenderPanel } from './prussian-panel';
import { point, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';
const red = 0x6d342d;
const black = 0x0a0a0d;
export const stripeLayers = [
  { offset: 0, width: 0.0035, color: red },
  { offset: 0.0035, width: 0.035, color: black },
  { offset: 0.0385, width: 0.0035, color: red },
];
export const stripePaint = (color: number) => color === red || color === black;
export function stripePanel(
  a: number,
  b: number,
  y: number,
  lo: number,
  hi: number,
  project = (p: Vec3) => p,
  dividers: number[] = [],
) {
  const from = project(point(a, y, lo)),
    to = project(point(b, y, hi));
  return tenderPanel(
    from.x + panelInset,
    to.x - panelInset,
    from.y,
    from.z + panelInset,
    to.z - panelInset,
    dividers.map((x) => project(point(x, y, lo)).x),
  );
}
export function finePanel(
  a: number,
  b: number,
  y: number,
  lo: number,
  hi: number,
  project = (p: Vec3) => p,
) {
  const from = project(point(a, y, lo)),
    to = project(point(b, y, hi));
  function ring(d: number) {
    return [
      point(from.x + d, y, from.z + d),
      point(to.x - d, y, from.z + d),
      point(to.x - d, y, to.z - d),
      point(from.x + d, y, to.z - d),
    ];
  }
  return stripeLayers.flatMap(({ offset, width, color }) => {
    const outer = ring(offset),
      inner = ring(offset + width);
    return outer.map((v, i) => {
      const j = (i + 1) % 4;
      const face = [v, outer[j], inner[j], inner[i]];
      return surface(y > 0 ? face.reverse() : face, color);
    });
  });
}
