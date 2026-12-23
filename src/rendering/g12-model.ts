import { LOCO_PAINT as c } from './loco-paint';
import { G81 } from './g81-spec';
import { g12Anchors } from './g12-anchors';
import {
  point as p,
  placeAssembly,
  transform,
  type Part,
} from './modular/assembly';
import type { G3Variant } from './g3-model';
import type { G3Motion } from './g3-motion';
import { g12 as g } from './g12-spec';
import { chassis, ends, g12Gear } from './g12-frame';
import { g12Body, sandLids } from './g12-body';
import { tenderFrame } from './g12-tender-frame';
import { tenderBody, waterLid } from './g12-tender';

export const isG12MovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid)$|:(cranks|coupling-rods|connecting-rod|valve|sand-lid):/.test(
    id,
  );
function root(name: 'engine' | 'tender', body: boolean): Part {
  return {
    id: 'g12:' + name,
    parent: 'g12',
    origin: p(),
    shapes: [],
    anchors: g12Anchors(name, body),
  };
}
function parts(v: G3Variant, m: G3Motion, moving: boolean, extra: number) {
  const result: Part[] = [{ id: 'g12', origin: p(), shapes: [] }];
  const body = v !== 'chassis';
  if (v !== 'tender') {
    result.push(root('engine', body));
    if (!moving)
      result.push(...chassis(), ...ends(1, body), ...(body ? g12Body() : []));
    if (body) result.push(...sandLids(m.sand));
  }
  if (v !== 'engine') {
    result.push(root('tender', body));
    if (!moving)
      result.push(
        ...tenderFrame(extra),
        ...ends(-1, body),
        ...(body ? tenderBody(extra) : []),
      );
    if (body) result.push(waterLid(m.water));
  }
  return result.concat(
    g12Gear(m.rotation, moving).filter(
      (w) => (v !== 'tender' && v !== 'engine') || w.parent === 'g12:' + v,
    ),
  );
}
function extendTender(components: Part[], extra: number) {
  for (const w of components) {
    if (w.id === 'g12:tender' && w.anchors) {
      for (const [key, a] of Object.entries(w.anchors)) {
        const rear = /^(coupling|buffer|lamp|light)/.test(key);
        const middle = /^(water:|hatch:water|coal:)/.test(key);
        if (rear || middle)
          w.anchors[key] = { ...a, x: a.x - (rear ? extra : extra / 2) };
      }
    }
    if (w.parent !== 'g12:tender') continue;
    const rear =
      /^g12:(beam:|coupling:|lamp:|lamp-bracket:|shunt-step:rear|rear-hatch|rear-ladder:)/.test(
        w.id,
      );
    const middle = w.id === 'g12:water-lid' || w.id === 'g12:coal-bunker';
    if (rear || middle)
      w.origin = { ...w.origin, x: w.origin.x - (rear ? extra : extra / 2) };
  }
}
export const g12DisplayOffset = (v: G3Variant) =>
  v === 'engine' ? -g.engineCenter : v === 'tender' ? -g.tenderCenter : 0;
export function g12LayoutOffset(v: G3Variant, inset: number, extra: number) {
  return g12DisplayOffset(v) + (v === 'engine' ? inset - extra / 2 : 0);
}
export function g12Assembly(
  angle = 0,
  variant: G3Variant = 'model',
  motion: G3Motion = { rotation: 0 },
  moving = false,
  inset = 0,
  extra = 0,
) {
  const offset = g12LayoutOffset(variant, inset, extra);
  const components = parts(variant, motion, moving, extra);
  if (extra) extendTender(components, extra);
  for (const root of components)
    if (root.parent === 'g12')
      root.origin = p(extra / 2 + (root.id === 'g12:engine' ? -inset : inset));
  return placeAssembly({ id: 'g12', parts: components }, {}).map((w) => ({
    ...w,
    position: transform(
      { ...w.position, x: w.position.x + offset },
      p(),
      angle,
    ),
    angle: w.angle + angle,
  }));
}
const prussian = new Map([
  [c.green, 0x3e412f],
  [c.greenLight, 0x4b4e3a],
  [c.red, 0x753b33],
  [c.darkRed, 0x5d2f29],
  [G81.lining, 0xa64634],
]);
export function placedG12Parts(
  angle = 0,
  variant: G3Variant = 'model',
  motion: G3Motion = { rotation: 0 },
  moving = false,
) {
  return g12Assembly(angle, variant, motion, moving).map((w) => ({
    ...w,
    shapes: w.shapes.map((shape) => {
      const color = prussian.get(shape.color);
      return color === undefined ? shape : { ...shape, color };
    }),
  }));
}
export const placedG12MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedG12Parts(a, v, m, true).filter(isG12MovingPart);
