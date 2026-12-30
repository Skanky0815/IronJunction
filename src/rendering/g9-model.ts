import { compoundSill } from './g72-cab';
import { shortFrame } from './g80-tender';
import { g71Pan, g71Cab, g71Body } from './g71-model';
import { G9, G71, G72 } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { shortAnchors, shortPart } from './g80-model';
import { G81, g81Part } from './g81-spec';
import { point as p, type Part } from './modular/assembly';
import { tube, box } from './platform-primitives';
import type { G81Variant } from './g81-model';
const { green, black, greenLight } = G81;

export function g9Anchors(variant: G81Variant, g = G9) {
  const a = shortAnchors(variant);
  for (const [id, v] of Object.entries(a)) {
    v.x += /tender|:rear|water|coal|crew|drawbar/.test(id) ? g.shift : -g.shift;
    if (id.startsWith('wheel:engine:'))
      v.x = g.drivers[Number(id.split(':')[2])] + G80.shift - g.shift;
    if (g === G72) adjustTenderAnchor(id, v);
    if (g !== G9 && id === 'coal:fill') v.z -= G71.tenderDrop;
    if (id === 'motion:drive-axle')
      Object.assign(v, {
        x: g.drivers[1] + G80.shift - g.shift,
        z: g.radius,
      });
    if (id.endsWith('sand:front')) {
      v.x += g !== G9 ? 1.42 : -1.7;
      v.z -= g !== G9 ? 0.59 : 0.16;
    }
    if (g !== G9 && id.startsWith('fitting:')) {
      v.x += 2 * g.shift;
      v.z -= 0.42;
    }
    if (id === 'smoke:chimney')
      Object.assign(v, {
        x: (g !== G9 ? 7.41 : 7.54) + G80.shift - g.shift,
        z: g !== G9 ? 4.2 : 4.29,
      });
  }
  return a;
}
export function g9Part(raw: Part, g = G9): Part {
  if (g !== G9 && raw.id === 'g81:firebox-underbody') return g71Pan();
  const shift = 2 * g.shift;
  const q = shortPart(raw);
  const move = (dx: number, dz = 0) => ({
    ...q,
    origin: p(q.origin.x + dx, q.origin.y, q.origin.z + dz),
  });
  if (g === G72 && q.id === 'g81:cab-sill') return compoundSill();
  if (g === G72 && q.id === 'g81:tender-frame') return shortFrame(true);
  if (g === G72 && q.id.startsWith('g81:water-'))
    return move(G72.waterShift, G72.waterLift);
  if (g !== G9 && q.id === 'g81:cab-front')
    return g71Cab(g === G72 ? 1.36 : 1.23);
  if (g !== G9 && q.id === 'g81:boiler-backhead') return move(shift, -0.3);
  if (q.id === 'g81:tender') return move(g.shift);
  if (q.id === 'g81:engine') return move(-g.shift);
  if (
    /^g81:(cab-(?!vent)|firebox|boiler-backhead|underfloor|fall-plate|drawbar)/.test(
      q.id,
    )
  )
    return move(shift);
  if (g !== G9) return g71Body(q, g === G72);
  return g9Body(q, move);
}
function g9Body(q: Part, move: (x: number, z?: number) => Part) {
  const shift = 2 * G9.shift;
  if (q.id === 'g81:cab-vent') return move(shift - 0.49, -0.02);
  if (q.id === 'g81:chimney') return chimney();
  if (q.id === 'g81:steam-dome') return dome();
  if (q.id === 'g81:sand-box:1' || q.id === 'g81:sand-lid:1')
    return move(-1.7, -0.16);
  if (q.id === 'g81:boiler-lines')
    return g81Part('boiler-lines', [-1, 1].flatMap(lines));

  if (q.id.startsWith('g81:air-pump') || q.id.startsWith('g81:feed-pump'))
    return move(1.23);
  return q;
}
function dome() {
  const at = (z: number) => p(5.35, 0, z);
  return g81Part('steam-dome', [
    tube(at(3.21), at(3.39), 0.515, green),
    tube(at(3.39), at(3.92), 0.458, green),
    tube(at(3.92), at(3.99), 0.47, greenLight),
    tube(at(3.99), at(4.05), 0.41, green),
    tube(at(4.05), at(4.09), 0.32, green),
    tube(at(4.09), at(4.12), 0.22, green),
  ]);
}
function chimney() {
  const at = (z: number) => p(7.54, 0, z);
  return g81Part('chimney', [
    tube(at(3.25), at(3.43), 0.34, black),
    tube(at(3.43), at(3.52), 0.26, black),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(at(3.52 + i * 0.09), at(3.61 + i * 0.09), 0.214 + 0.007 * i, black),
    ),
    tube(at(4.24), at(4.29), 0.292, black),
  ]);
}
function lines(s: number) {
  const at = (x: number, y: number, z: number) => p(x, y * s, z);
  const path = [
    at(3, 0.35, 3.41),
    at(3, 0.68, 3.12),
    at(3.13, 0.91, 2.7),
    at(3.65, 0.96, 1.56),
    at(3.65, 0.96, 0.32),
    at(3.53, 0.76, 0.14),
  ];
  return [
    ...path.slice(1).map((b, i) => tube(path[i], b, 0.025, green)),
    tube(at(0.54, 0.89, 2.52), at(7.52, 0.89, 2.52), 0.026, green),
    tube(at(5.35, 0.44, 3.77), at(5.62, 0.76, 3.15), 0.049, greenLight),
    tube(at(5.62, 0.76, 3.15), at(5.62, 0.94, 1.6), 0.049, green),
    tube(at(-1.17, 1.21, 1.23), at(-1.17, 1.21, 2.48), 0.024, greenLight),
    box(5.21, s * 0.87 - 0.03, 2.24, 0.32, 0.06, 0.33, green),
  ];
}

function adjustTenderAnchor(id: string, v: Part['origin']) {
  if (id.includes('water'))
    Object.assign(v, p(v.x + G72.waterShift, v.y, v.z + G72.waterLift));
  if (id === 'coal:fill')
    v.x += (G72.tank.divider + G72.tank.front) / 2 - G80.coal.x;
  if (id.startsWith('tail:tender:'))
    v.x = G72.tank.back + G80.shift + G72.shift;
}
