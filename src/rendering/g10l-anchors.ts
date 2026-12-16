import { G10L as g } from '../shared/g10l-geometry';
import { sandHinge } from './g10l-equipment';
import { cabAnchors } from './p8-anchors';
import { endAnchors, g81Anchors, wheelAnchors } from './g81-anchors';
import { point, type Vec3 } from './modular/assembly';

function shifted(
  points: Record<string, Vec3>,
  dx: number,
): Record<string, Vec3> {
  return Object.fromEntries(
    Object.entries(points).map(([id, p]) => [id, { ...p, x: p.x + dx }]),
  );
}

export function g10lAnchors(
  part: 'engine' | 'tender',
  chassis = false,
): Record<string, Vec3> {
  const anchors =
    part === 'tender'
      ? tenderAnchors()
      : {
          ...shifted(endAnchors(1), g.extension),
          ...wheelAnchors('engine', g.axles),
          ...engineCrew(),
          'motion:drive-axle': point(g.axles[2], 0, g.radius),
          'smoke:chimney': g.chimney,
          'steam:cylinder': g.cylinder,
          'fitting:whistle': g.valve,
          'sand:front': g.sand,
          'hatch:sand:front': sandHinge,
          'drawbar:engine': point(-2.44, 0, 1.04),
        };
  return chassis
    ? Object.fromEntries(
        Object.entries(anchors).filter(([id]) =>
          /^(coupling|buffer|wheel|motion|drawbar|tender:drawbar)/.test(id),
        ),
      )
    : anchors;
}

function tenderAnchors() {
  const anchors = shifted(g81Anchors('tender'), -g.extension);
  for (const name of ['crew:tender:left', 'crew:tender:right'])
    anchors[name].z = g.deckZ;
  return anchors;
}

function engineCrew() {
  const anchors = shifted(cabAnchors(), g.cabShift);
  for (const [name, anchor] of Object.entries(anchors))
    if (name !== 'crew:driver-rest') anchor.z = g.deckZ;
  return anchors;
}
