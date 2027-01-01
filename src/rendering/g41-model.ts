import { G41 as g } from '../shared/s1-geometry';
import { G3, g3Part } from './g3-spec';
import { g3CrewAnchors } from './g3-anchors';
import { g3Boiler } from './g3-boiler';
import { g3Cab } from './g3-cab';
import { g3EngineFrame, ends } from './g3-frame';
import { g3Cylinders } from './g3-gear';
import { G3_SAND_HINGE, g3Hatches } from './g3-hatches';
import type { G3Variant } from './g3-model';
import type { G3Motion } from './g3-motion';
import { locoShuntingSteps } from './loco-shunting-steps';
import { point, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

const dx = g.front - G3.front;
const offset = (v: Vec3) => ({ ...v, x: v.x + dx });
const shifted = (p: Part) => ({ ...p, origin: offset(p.origin) });
export function g41Crew(): Record<string, Vec3> {
  return Object.fromEntries(
    Object.entries(g3CrewAnchors()).map(([k, p]) => [k, offset(p)]),
  );
}
export function g41Anchors() {
  const crew = g41Crew();
  return {
    ...crew,
    'crew:left': crew['crew:fireman'],
    'crew:right': crew['crew:driver'],
    'smoke:chimney': g.chimney,
    'steam:cylinder': g.cylinder,
    'steam:cylinder:left': { ...g.cylinder, y: -g.cylinder.y },
    'steam:cylinder:right': g.cylinder,
    'steam:valve': g.valve,
    'smokebox:hinge': offset(point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ)),
    'fitting:whistle': offset(point(0.3, 0.2, 3.7)),
    'sand:front': g.sand,
    'hatch:sand:front': offset(G3_SAND_HINGE),
  };
}

function sanding(s: number) {
  const at = (x: number, y: number, z: number) => point(x, s * y, z);
  const a = at(g.sand.x - 0.06, 0.33, 2.65),
    b = at(3.62, 0.75, 2.1),
    c = at(3.82, 0.75, G3.deckZ);
  return [
    tube(a, b, 0.022, G3.green),
    tube(b, c, 0.022, G3.green),
    tube(c, at(3.86, 0.74, 0.42), 0.022, G3.red),
    tube(at(3.86, 0.74, 0.42), at(3.54, 0.74, 0.07), 0.022, G3.red),
  ];
}
function cylinderCover(s: number) {
  const panel = (z: number, y: number, half: number) => [
    point(6.06 - half, s * y, z),
    point(6.06 + half, s * y, z),
  ];
  const face = [
    ...panel(G3.deckZ, 1.19, 0.33),
    ...panel(1.95, 0.69, 0.27).reverse(),
  ];
  const back = face.map((p) => ({ ...p, y: p.y - s * 0.055 }));
  if (s > 0) {
    face.reverse();
    back.reverse();
  }
  return [
    surface(face, G3.black),
    surface([...back].reverse(), G3.black),
    ...face.map((p, i) => {
      const j = (i + 1) % 4;
      return surface([p, back[i], back[j], face[j]], G3.black);
    }),
    box(5.76, s * 1.1 - 0.12, 0.94, 0.6, 0.24, 0.21, G3.black),
  ];
}
const edgeHeight = 0.06;
function frame() {
  const xs = g.drivers.map((x) => x - dx);
  return [
    ...g3EngineFrame(g.radius, xs, edgeHeight).map(shifted),
    ...[-1, 1].flatMap((s) => g3Cylinders(s, true)).map(shifted),
    g3Part('cab-extension', [
      box(
        g.joint,
        -1.34,
        G3.deckZ - edgeHeight,
        G3.joint + dx - g.joint,
        2.68,
        edgeHeight,
        G3.red,
      ),
    ]),
    ...ends(1, g.front),
    ...ends(-1, g.rear, 0.65),
    ...locoShuntingSteps('Preußische G 4.1', 's1', true),
  ];
}
let boilerParts: Part[] | undefined;
export function g41Engine(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
): Part[] {
  const parts = moving ? [] : frame();
  if (variant === 'chassis') return parts;
  const boiler = (boilerParts ??= g3Boiler(0.64, true)).filter(
    (p) => !moving || p.id === 'g3:sand-lid' || p.id === 'g3:smokebox-door',
  );
  parts.push(...g3Hatches(boiler, m).map(shifted));
  if (!moving)
    parts.push(
      ...g3Cab(
        [
          [-1.2, -0.68],
          [-0.51, 0.01],
        ],
        -2.13,
      ).map(shifted),
      g3Part('cylinder-covers', [-1, 1].flatMap(cylinderCover)),
      g3Part('sand-pipes', [-1, 1].flatMap(sanding)),
    );
  return parts;
}
