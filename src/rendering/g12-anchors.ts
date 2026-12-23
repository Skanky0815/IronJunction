import { g12Sand } from '../shared/g12-geometry';
import { point as p, type Vec3 } from './modular/assembly';
import { wheelAnchors } from './g81-anchors';
import { g12 as g, sides } from './g12-spec';

export const g12Lamp = (end: number, s: number, early = false) =>
  end < 0
    ? p(-8.625, s * 1.19, 1.53)
    : early
      ? p(g.beam + 0.22, s * 0.875, 1.53)
      : p(g.beam - 0.12, s * 1.02, 1.43);
function endPoints(
  end: number,
  body: boolean,
  early = false,
): Record<string, Vec3> {
  const name = end > 0 ? 'front' : 'rear',
    tip = (end * g.length) / 2;
  const anchors: Record<string, Vec3> = {
    ['coupling:' + name]: p(end * (g.beam + 0.46), 0, 1.04),
    ['couplingTrigger:' + name]: p(tip, 0, 1.04),
  };
  for (const s of sides) {
    const tag = name + ':' + (s < 0 ? 'left' : 'right');
    anchors['buffer:' + tag] = p(tip, s * 0.875, 1.04);
    if (!body) continue;
    const lamp = g12Lamp(end, s, early);
    anchors['lamp:' + tag] = lamp;
    anchors['light:' + tag] = p(lamp.x + end * 0.11, lamp.y, lamp.z);
  }
  return anchors;
}
function engine(body: boolean, early: boolean) {
  const base = {
    ...endPoints(1, body, early),
    ...wheelAnchors(
      'engine',
      g.axles.map((x) => x + g.drive),
    ),
    ...wheelAnchors('leading', [g.leading]),
    'motion:drive-axle': p(g.drive, 0, g.radius),
    'drawbar:engine': p(-2.27, 0, 1.04),
  };
  if (!body) return base;
  return {
    ...base,
    'crew:left': p(-2, -0.95, 1.68),
    'crew:right': p(-2, 0.95, 1.68),
    'crew:driver': p(-2, 0.95, 1.68),
    'crew:fireman': p(-2, -0.84, 1.68),
    'crew:driver-rest': p(-2, 1.31, 2.95),
    'smoke:chimney': p(g.chimney, 0, 4.55),
    'fitting:valve': g.valve,
    'steam:cylinder:left': { ...g.cylinder, y: -g.cylinder.y },
    'steam:cylinder:right': g.cylinder,
    'fitting:whistle': g.whistle,
    'sand:rear': g12Sand(g.sand[0]),
    'sand:front': g12Sand(g.sand[1]),
    'hatch:sand:rear': p(g.sand[0], -0.35, 4.23),
    'hatch:sand:front': p(g.sand[1], -0.35, 4.23),
  };
}
function tender(body: boolean, axles: number[]) {
  const base = {
    ...endPoints(-1, body),
    ...wheelAnchors('tender', axles),
    'tender:drawbar': p(-2.85, 0, 1.04),
  };
  if (!body) return base;
  return {
    ...base,
    'water:center': g.water,
    'hatch:water': p(-8.32, 0, 2.8),
    'coal:fill': g.coal,
    'crew:tender:left': p(-2.83, -1.08, 1.715),
    'crew:tender:right': p(-2.83, 1.08, 1.715),
  };
}
export const g12Anchors = (
  name: 'engine' | 'tender',
  body: boolean,
  axles = g.tender,
  early = false,
): Record<string, Vec3> =>
  name === 'engine' ? engine(body, early) : tender(body, axles);
