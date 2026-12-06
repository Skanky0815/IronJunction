import { P8_WATER_HATCH } from './p8-tender';
import { point } from './modular/assembly';
import type { P8Variant } from './p8-model';
import { P8 } from './p8-spec';
export function p8Anchors(variant: P8Variant = 'model') {
  const engine = {
    'crew:left': point(-1.7, -0.93, 1.48),
    'crew:right': point(-1.7, 0.93, 1.48),
    'smoke:chimney': point(7.43, 0, 4.16),
    'sand:rear': point(1.05, 0, 3.86),
    'sand:front': point(3.1, 0, 3.86),
    'bogie:leading:pivot': point(P8.leadingCenter, 0, 1.16),
    'motion:drive-axle': point(P8.axles[1], 0, P8.radius),
    ...endAnchors(1),
  };
  const tender = {
    'water:center': { ...P8_WATER_HATCH },
    'coal:fill': point(
      (P8.coalRear + P8.coalFront) / 2,
      0,
      3.08 + P8.tenderRise,
    ),
    'crew:tender:rear-right': point(-8.38, 1.29, 0.995),
    'tail:tender:left': point(-8.29, -1.15, 2.72 + P8.tenderRise),
    'tail:tender:right': point(-8.29, 1.15, 2.72 + P8.tenderRise),
    'drawbar:tender': point(-2.78, 0, 1.04),
    ...endAnchors(-1),
  };
  return {
    ...(variant === 'tender' ? {} : engine),
    ...(variant === 'engine' ? {} : tender),
  };
}
function endAnchors(end: number) {
  const name = end > 0 ? 'front' : 'rear',
    x = end > 0 ? P8.front : P8.rear;
  return {
    [`coupling:${name}`]: point(x + end * 0.46, 0, 1.04),
    [`couplingTrigger:${name}`]: point(x + end * 0.65, 0, 1.04),
    ...Object.fromEntries(
      [-1, 1].flatMap((s) => [
        [`buffer:${name}:${s}`, point(x + end * 0.65, s * 0.875, 1.04)],
        [
          `lamp:${name}:${s}`,
          point(end > 0 ? 8.44 + P8.frontExtension : -8.48, s * 0.99, 1.55),
        ],
      ]),
    ),
  };
}
