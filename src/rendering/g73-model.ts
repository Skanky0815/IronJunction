import { g71Cab } from './g71-model';
import { g73Body } from './g73-body';
import { G72, G73 } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { g71Frame } from './g71-frame';
import type { G81Variant } from './g81-model';
import { g81Part, G81 as c } from './g81-spec';
import { g81Wheel } from './g81-wheel';
import { g9Anchors } from './g9-model';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

const drop = G73.bodyDrop;
const delta = G73.shift - G72.shift;
const { pilot: x, pilotRadius: r } = G73;

export function g73Anchors(variant: G81Variant) {
  const anchors = g9Anchors(variant, G72);
  for (const [key, v] of Object.entries(anchors)) {
    v.x += /tender|:rear|water|coal|crew|drawbar|fitting:/.test(key)
      ? delta
      : -delta;
    if (key.startsWith('wheel:engine:') || key === 'motion:drive-axle')
      v.x -= G73.setback;
    if (key.endsWith('sand:front')) {
      v.x += G73.sand - 6.12;
      v.z += 0.43 - drop;
    }
    if (key === 'crew:left' || key === 'crew:right') v.z = 1.36;
    if (key.startsWith('fitting:')) v.z += 0.29 - drop;
    if (key === 'smoke:chimney') {
      v.x = G73.stack + G80.shift - G73.shift;
      v.z = G73.stackZ;
    }
  }
  if (variant !== 'tender')
    for (const s of [-1, 1])
      anchors['wheel:engine:4:' + s] = p(
        x + G80.shift - G73.shift,
        s * 0.7175,
        0,
      );
  return anchors;
}

export function pilotParts(rotation: number, full: boolean) {
  const wheels = [-1, 1].flatMap((s) =>
    g81Wheel(x, r, s, false, (rotation * G73.radius) / r, full),
  );
  if (full)
    wheels.push(
      g81Part('pilot-frame', [
        tube(p(x, -0.78, r), p(x, 0.78, r), 0.079, c.darkRed),
        ...[-1, 1].flatMap((s) => [
          box(
            x - 0.18,
            s * 0.54 - 0.093,
            r - 0.13,
            0.36,
            0.186,
            0.42,
            c.darkRed,
          ),
          tube(p(6.65, s * 0.49, 0.89), p(x, s * 0.54, r), 0.083, c.red),
        ]),
      ]),
    );
  return wheels;
}

function barrel(part: Part): Part {
  return {
    ...part,
    shapes: part.shapes.map((shape) => {
      if (shape.kind !== 'tube') return shape;
      if (shape.radius > 0.75) return { ...shape, radius: shape.radius + 0.06 };
      const out = (v: Part['origin']) => p(v.x, v.y * 1.08, v.z);
      return { ...shape, from: out(shape.from), to: out(shape.to) };
    }),
  };
}

export function g73Part(part: Part): Part {
  const id = part.id.slice(4);
  const move = (dx: number, dz = 0, dy = 0): Part => ({
    ...part,
    origin: p(part.origin.x + dx, part.origin.y + dy, part.origin.z + dz),
  });
  if (id === 'engine') return move(-delta);
  if (id === 'tender') return move(delta);
  if (id === 'engine-frame') return g81Part(id, g71Frame(true, 2 * delta));
  if (
    /^(wheel:|axle:|coupling-rod:|apron:)/.test(id) &&
    part.parent === 'g81:engine'
  )
    return move(-G73.setback);
  if (id === 'cab-front')
    return {
      ...g71Cab(1.36 + drop, true),
      origin: p(part.origin.x + 2 * delta, 0, -drop),
    };
  if (/^(cab-(side|roof|rear)|firebox$|boiler-backhead)/.test(id))
    return move(2 * delta, -drop);
  if (/^(safety-valves|second-cab-fitting)/.test(id))
    return move(2 * delta, 0.29 - drop);
  if (/^cab-(vent|sill|floor|lining)$/.test(id)) return g73Body(id, part);
  if (/^(firebox-underbody|underfloor|fall-plate|drawbar)/.test(id))
    return move(2 * delta);
  return boilerPart(part, id, move);
}
function boilerPart(
  part: Part,
  id: string,
  move: (x: number, z: number) => Part,
): Part {
  if (id === 'boiler') return barrel(move(0, 0.23 - drop));
  if (/^(sand-box|sand-lid)/.test(id))
    return move(G73.sand - 6.12, 0.43 - drop);
  if (id === 'steam-dome') return move(1.42, 0.29 - drop);
  if (id === 'chimney') return move(G73.stack - 7.41, G73.stackZ - 4.2);
  if (id === 'smokebox-door') return move(0, 0.23 - drop);
  return gearOrBody(part, id);
}

function gearOrBody(part: Part, id: string): Part {
  if (id.startsWith('connecting-rod:')) return pilotRod(part);
  if (/^(cylinder|crosshead-guide):/.test(id))
    return {
      ...part,
      origin: p(-G73.setback, id.endsWith(':-1') ? -0.18 : 0.18),
    };
  return g73Body(id, part);
}

function pilotRod(part: Part): Part {
  const side = part.id.endsWith(':-1') ? -1 : 1;
  const shifted = { ...part, origin: p(-G73.setback, side * 0.18) };
  const [pin, ...rest] = part.shapes;
  if (pin.kind !== 'tube') return shifted;
  return {
    ...shifted,
    shapes: [
      { ...pin, from: p(pin.from.x, pin.from.y - side * 0.18, pin.from.z) },
      ...rest,
    ],
  };
}
