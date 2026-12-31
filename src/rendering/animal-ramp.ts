import { point as p, type PlacedPart } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { PFW_FLAP, PFW } from './pfw-spec';
import { PFW_OUT } from './pfw-door-leaves';

const angle = Math.PI * 0.53;
const flap = PFW_FLAP - PFW.floor;
const toe = PFW_OUT + flap * Math.sin(angle);
const drop = -(flap * Math.cos(angle) + 0.05 * Math.sin(angle));
const wood = 0x865d3e;
const iron = 0x44453c;
const sides = [-1, 1];

export type AnimalRamp = ReturnType<typeof animalRamp>;
export function animalRamp(horses: boolean, rise: number) {
  const start = horses ? toe : 1.36;
  const height = horses ? rise - drop : rise;
  const end = start + Math.max(2.6, height * 3.1);
  const width = horses ? 0.86 : 0.73;
  const floor = (y: number) => {
    if (horses && y < start)
      return rise - (drop * Math.max(0, y - PFW_OUT)) / (toe - PFW_OUT);
    return height * Math.max(0, Math.min(1, (end - y) / (end - start)));
  };
  return { start, end, width, height, floor };
}

function railing(r: AnimalRamp, side: number) {
  const x = r.width * side;
  const at = (y: number, h: number) => p(x, y, r.floor(y) + h);
  const post = (y: number) => [
    upright(x, y, r.floor(y)),
    box(x - 0.044, y - 0.044, r.floor(y), 0.088, 0.088, 0.115, iron),
  ];
  return [
    ...(r.start === toe
      ? [0.54, 0.96].map((h) =>
          tube(at(PFW_OUT, h), at(r.start, h), 0.032, iron, 'iron'),
        )
      : []),
    ...trestle(r, x),
    ...[r.start, (r.start + r.end) / 2, r.end].flatMap(post),
    ...[0.1, 0.54, 0.96].map((h) => ({
      ...tube(at(r.start, h), at(r.end, h), 0.052, wood, 'timber'),
      flatRatio: 0.54,
    })),
  ];
}

function walkway(r: AnimalRamp) {
  const corners = (z: number) => [
    p(-r.width, r.start, r.height + z),
    p(r.width, r.start, r.height + z),
    p(r.width, r.end, z),
    p(-r.width, r.end, z),
  ];
  const top = corners(0),
    bottom = corners(-0.094);
  return [
    surface(top, 0xa47c52, 'platformWeatheredWood'),
    surface(bottom.slice().reverse(), wood, 'timber'),
    ...top.map((a, i) => {
      const j = (i + 1) % 4;
      return surface([a, bottom[i], bottom[j], top[j]], wood, 'timber');
    }),
    ...treads(r),
  ];
}

export function rampPart(r: AnimalRamp): PlacedPart {
  return {
    id: 'stock:ramp',
    origin: p(),
    position: p(),
    angle: 0,
    shapes: [...walkway(r), ...sides.flatMap((s) => railing(r, s))],
  };
}

function treads(r: AnimalRamp) {
  return Array.from(
    { length: Math.floor((r.end - r.start) / 0.31) },
    (_, i) => {
      const y = r.start + 0.15 + i * 0.31;
      return box(
        -r.width,
        y - 0.028,
        r.floor(y) - 0.014,
        2 * r.width,
        0.056,
        0.038,
        wood,
        'timber',
      );
    },
  );
}

function upright(x: number, y: number, z: number) {
  return box(x - 0.037, y - 0.037, z - 0.07, 0.074, 0.074, 1.1, wood, 'timber');
}

function trestle(r: AnimalRamp, x: number) {
  const y = r.start + 0.12;
  const h = r.floor(y) - 0.07;
  if (h < 0.13) return [];
  return [
    box(x - 0.048, y - 0.05, 0, 0.096, 0.1, h, wood, 'timber'),
    box(x - 0.076, y - 0.21, 0, 0.152, 0.42, 0.052, wood, 'timber'),
    {
      ...tube(
        p(x, y, 0.12),
        p(x, y + 0.94, r.floor(y + 0.94) - 0.062),
        0.05,
        wood,
        'timber',
      ),
      flatRatio: 0.71,
    },
  ];
}
