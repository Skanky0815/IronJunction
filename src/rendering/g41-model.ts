import { unionFrame, unionBody, cabOffset, unionLift } from './g43-model';
import { G41 as g, G42, G43, engineShift42 } from '../shared/s1-geometry';
import { compoundDetails, compoundCab, unionCabDrop } from './g42-details';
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
type GoodsGear = typeof g | typeof G42 | typeof G43;
function translate(gear: GoodsGear, v: Vec3) {
  return gear !== g ? { ...v, x: v.x + engineShift42 } : v;
}
export function g41Crew(gear: GoodsGear = g): Record<string, Vec3> {
  return Object.fromEntries(
    Object.entries(g3CrewAnchors()).map(([k, p]) => [
      k,
      gear === G43 ? { ...p, x: p.x + cabOffset } : translate(gear, offset(p)),
    ]),
  );
}
export function g41Anchors(gear: GoodsGear) {
  const crew = g41Crew(gear);
  const at = (p: Vec3) => translate(gear, offset(p));
  return {
    ...crew,
    'crew:left': crew['crew:fireman'],
    'crew:right': crew['crew:driver'],
    'smoke:chimney': gear.chimney,
    'steam:cylinder': gear.cylinder,
    'steam:cylinder:left': { ...gear.cylinder, y: -gear.cylinder.y },
    'steam:cylinder:right': gear.cylinder,
    'steam:valve': gear.valve,
    'smokebox:hinge':
      gear === G43
        ? point(G43.front - 0.418, 0.63, G43.boilerZ)
        : at(point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ)),
    'fitting:whistle':
      gear === G43
        ? point(0.3 + cabOffset, 0.2, 3.7 - unionCabDrop)
        : at(point(0.3, 0.2, 3.7)),
    'sand:front': gear.sand,
    'hatch:sand:front': {
      ...G3_SAND_HINGE,
      x: gear.sand.x,
      z: G3_SAND_HINGE.z + (gear === G43 ? unionLift : 0),
    },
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
function cylinderCover(s: number, compound: boolean) {
  const panel = (z: number, y: number, half: number) => [
    point(6.06 - half, s * y, z),
    point(6.06 + half, s * y, z),
  ];
  const face = [
    ...panel(G3.deckZ, compound ? 1.26 : 1.19, compound ? 0.375 : 0.33),
    ...panel(1.95, 0.69, compound ? 0.34 : 0.27).reverse(),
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
function frame(gear: GoodsGear) {
  const joint = gear.joint - (gear !== g ? engineShift42 : 0);
  const xs = g.drivers.map((x) => x - dx);
  return [
    ...g3EngineFrame(gear.radius, xs, edgeHeight).map(shifted),
    ...[-1, 1]
      .flatMap((s) =>
        g3Cylinders(
          s,
          true,
          gear !== g ? gear.cylinders[s > 0 ? 0 : 1] / 2 + 0.075 : 0.3,
        ),
      )
      .map(shifted),
    g3Part('cab-extension', [
      box(
        joint,
        -1.34,
        G3.deckZ - edgeHeight,
        G3.joint + dx - joint,
        2.68,
        edgeHeight,
        G3.red,
      ),
    ]),
    ...ends(1, g.front),
  ];
}
function unionEngine(variant: G3Variant, m: G3Motion, moving: boolean) {
  const parts = moving
    ? []
    : [
        ...unionFrame(),
        ...ends(-1, G43.rear, 0.65),
        ...locoShuntingSteps('Preußische G 4.3', 's1', true),
      ];
  if (variant !== 'chassis') parts.push(...unionBody(m, moving));
  return parts;
}
let boilerParts: Part[] | undefined;
export function g41Engine(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
  gear: GoodsGear,
) {
  if (gear === G43) return unionEngine(variant, m, moving);
  const parts = engine(variant, m, moving, gear);
  const result =
    gear !== g
      ? parts.map((p) => ({ ...p, origin: translate(gear, p.origin) }))
      : parts;
  if (!moving)
    result.push(
      ...ends(-1, gear.rear, 0.65),
      ...locoShuntingSteps(
        gear !== g ? 'Preußische G 4.2' : 'Preußische G 4.1',
        's1',
        true,
      ),
    );
  return result;
}
function engine(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
  gear: GoodsGear,
): Part[] {
  const parts = moving ? [] : frame(gear);
  if (variant === 'chassis') return parts;
  const boiler = (boilerParts ??= g3Boiler(0.64, true)).filter(
    (p) => !moving || p.id === 'g3:sand-lid' || p.id === 'g3:smokebox-door',
  );
  const compound = gear !== g;
  for (const part of g3Hatches(boiler, m)) {
    if (
      compound &&
      ['g3:feed-pipes', 'g3:boiler-handrails', 'g3:chimney'].includes(part.id)
    )
      continue;
    parts.push(shifted(part));
  }
  if (!moving) parts.push(...bodyDetails(compound));
  return parts;
}
function bodyDetails(compound: boolean) {
  return [
    ...(compound
      ? compoundCab(false)
      : g3Cab(
          [
            [-1.2, -0.68],
            [-0.51, 0.01],
          ],
          -2.13,
        )
    ).map(shifted),
    ...(compound ? compoundDetails(false).map(shifted) : []),
    g3Part(
      'cylinder-covers',
      [-1, 1].flatMap((s) => cylinderCover(s, compound)),
    ),
    g3Part('sand-pipes', [-1, 1].flatMap(sanding)),
  ];
}
