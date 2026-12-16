import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import type { G81Variant } from './g81-model';
import { G81 } from './g81-spec';
import { G81_COAL_INLET } from '../shared/g81-geometry';
import { G81_WATER_HATCH } from './g81-water-hatch';
import { g81SandFill, g81SandHinge } from './g81-sand-lids';
import { g81LampPosition } from './g81-details';
import { g81CouplingAnchor } from './g81-couplings';
export function g81Anchors(
  variant: G81Variant = 'model',
): Record<string, Vec3> {
  const anchors = {
    ...(variant !== 'tender' ? engineAnchors() : {}),
    ...(variant !== 'engine' ? tenderAnchors() : {}),
  };
  return variant === 'chassis'
    ? Object.fromEntries(
        Object.entries(anchors).filter(([id]) =>
          /^(coupling|buffer|wheel|motion|tender:drawbar)/.test(id),
        ),
      )
    : anchors;
}
function engineAnchors() {
  return {
    ...endAnchors(1),
    ...wheelAnchors('engine', G81.axles),
    'sand:rear': g81SandFill(0),
    'sand:front': g81SandFill(1),
    'hatch:sand:rear': g81SandHinge(0),
    'hatch:sand:front': g81SandHinge(1),
    'smoke:chimney': point(7.34, 0, 4.055),
    'crew:left': point(-1.87, -0.95, G81.cabFloorZ),
    'crew:right': point(-1.87, 0.95, G81.cabFloorZ),
    'motion:drive-axle': point(G81.axles[1], 0, G81.radius),
    'drawbar:engine': point(-2.15, 0, 1.04),
    'fitting:whistle': point(0.2, 0, 3.91),
    'fitting:second': point(0.55, -0.18, 3.89),
  };
}
function tenderAnchors() {
  return {
    ...endAnchors(-1),
    ...wheelAnchors('tender', G81.tenderAxles),
    'tender:drawbar': point(-2.6, 0, 1.04),
    'coal:fill': { ...G81_COAL_INLET },
    'water:center': { ...G81_WATER_HATCH },
    'hatch:water': point(
      G81_WATER_HATCH.x + 0.28,
      0,
      G81_WATER_HATCH.z - 0.045,
    ),
    'crew:tender:left': point(-2.9, -1.18, 1.29),
    'crew:tender:right': point(-2.9, 1.18, 1.29),
    'crew:tender:rear-right': point(-8.25, 1.32, 1.035),
    ...Object.fromEntries(
      [-1, 1].map((s) => [
        `tail:tender:${s < 0 ? 'left' : 'right'}`,
        point(G81.tenderTankRear - 0.04, s * 1.12, 2.61),
      ]),
    ),
  };
}
export function endAnchors(end: number) {
  const name = end > 0 ? 'front' : 'rear';
  return {
    [`coupling:${name}`]: g81CouplingAnchor(end),
    [`couplingTrigger:${name}`]: g81CouplingAnchor(end, true),
    ...Object.fromEntries(
      [-1, 1].flatMap((s) => {
        const p = g81LampPosition(end, s),
          side = s < 0 ? 'left' : 'right';
        return [
          [`lamp:${name}:${side}`, p],
          [`light:${name}:${side}`, point(p.x + end * 0.11, p.y, p.z)],
          [
            `buffer:${name}:${side}`,
            point(
              (end > 0 ? G81.front : G81.rear) + end * 0.65,
              s * 0.875,
              1.04,
            ),
          ],
        ];
      }),
    ),
  };
}
export function wheelAnchors(part: string, axles: number[]) {
  return Object.fromEntries(
    axles.flatMap((x, i) =>
      [-1, 1].map((s) => [`wheel:${part}:${i}:${s}`, point(x, s * 0.7175, 0)]),
    ),
  );
}
