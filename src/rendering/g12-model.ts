import { bonnetX, bonnetLid, stackHeight } from './g121-details';
import type { EarlyKey } from '../shared/g12-family';
import { casselAnchors, casselLayout } from './g121-cassel';
import {
  earlyCoal,
  cassel,
  engineExtension,
  earlyType,
} from '../shared/g12-geometry';
import { LOCO_PAINT as c } from './loco-paint';

import { g12Anchors } from './g12-anchors';
import {
  point as p,
  placeAssembly,
  transform,
  type Part,
} from './modular/assembly';
import type { G3Variant } from './g3-model';
import type { G3Motion } from './g3-motion';
import { g12 as g, lowerBody } from './g12-spec';
import { chassis, ends, g12Gear } from './g12-frame';
import { g12Body, sandLids } from './g12-body';
import { tenderFrame } from './g12-tender-frame';
import { tenderBody, waterLid } from './g12-tender';

export const isG12MovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid)$|:(cranks|coupling-rods|connecting-rod|valve|sand-lid):/.test(
    id,
  );
function root(
  name: 'engine' | 'tender',
  body: boolean,
  axles = g.tender,
  early = false,
): Part {
  return {
    id: 'g12:' + name,
    parent: 'g12',
    origin: p(),
    shapes: [],
    anchors: g12Anchors(name, body, axles, early),
  };
}
export function earlyEngineAnchors(key: EarlyKey) {
  const a = engineRoot(true, key).anchors!;
  casselAnchors(a);
  return a;
}
function engineRoot(body: boolean, key?: EarlyKey) {
  const w = root('engine', body, g.tender, !!key);
  const a = w.anchors;
  if (!body || !key || !a) return w;
  a['smoke:chimney'] = p(g.chimney, 0, stackHeight(key));
  a['steam:cylinder:left'] = p(g.drive + 4.84, -1.14, 0.32);
  a['steam:cylinder:right'] = p(g.drive + 4.84, 1.14, 0.32);
  if (key !== 'g121-sachsen') {
    delete a['sand:rear'];
    delete a['hatch:sand:rear'];
    a['sand:front'] = p(bonnetX, 0, 4.3);
    a['hatch:sand:front'] = p(bonnetX, -0.34, 4.26);
  } else {
    for (const [i, name] of ['rear', 'front'].entries()) {
      a['sand:' + name] = p(cassel.sand[i], 0, 4.28);
      a['hatch:sand:' + name] = p(cassel.sand[i], -0.35, 4.23);
    }
  }
  return w;
}
function tenderAxles(extra: number) {
  if (!earlyType(extra)) return g.tender;
  const tail = extra - cassel.extension;
  return cassel.tender.map((x, i) => (i < 2 ? x - tail : x));
}
function lids(key?: EarlyKey, open?: number) {
  if (!key) return sandLids(open);
  return (key === 'g121' ? [bonnetLid(open)] : sandLids(open, cassel.sand)).map(
    lowerBody,
  );
}
type AssemblyOptions = { moving: boolean; extra: number; regional: boolean };
function parts(v: G3Variant, m: G3Motion, options: AssemblyOptions) {
  const { moving, extra, regional } = options;
  const result: Part[] = [{ id: 'g12', origin: p(), shapes: [] }];
  const early = earlyType(extra);
  const axles = tenderAxles(extra);
  const extension = engineExtension(extra);
  const tail = extra - extension;
  const body = v !== 'chassis';
  if (v !== 'tender') {
    result.push(engineRoot(body, early));
    if (!moving)
      result.push(
        ...chassis(!!early, extension),
        ...ends(1, body, !!early),
        ...(body ? g12Body(early, regional) : []),
      );
    if (body) result.push(...lids(early, m.sand));
  }
  if (v !== 'engine') {
    result.push(root('tender', body, axles));
    if (!moving)
      result.push(
        ...tenderFrame(tail, axles),
        ...ends(-1, body),
        ...(body ? tenderBody(tail, early, regional) : []),
      );
    if (body) result.push(waterLid(m.water));
  }
  return result.concat(gear(v, m, moving, axles));
}
function gear(v: G3Variant, m: G3Motion, moving: boolean, axles: number[]) {
  return g12Gear(m.rotation, moving, axles).filter(
    (w) => (v !== 'tender' && v !== 'engine') || w.parent === 'g12:' + v,
  );
}
function extendTender(components: Part[], extra: number, total: number) {
  for (const w of components) {
    if (w.id === 'g12:tender' && w.anchors) {
      for (const [key, a] of Object.entries(w.anchors)) {
        const early = earlyType(total);
        if (key === 'coal:fill' && early) {
          w.anchors[key] = earlyCoal(early);
          continue;
        }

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
  const extension = engineExtension(extra);
  return (
    g12DisplayOffset(v) +
    (v === 'engine'
      ? inset - (extra - extension) / 2
      : v === 'tender'
        ? extension / 2
        : 0)
  );
}
export function g12Assembly(
  angle = 0,
  variant: G3Variant = 'model',
  motion: G3Motion = { rotation: 0 },
  moving = false,
  inset = 0,
  extra = 0,
  regional = false,
) {
  const offset = g12LayoutOffset(variant, inset, extra);
  const components = parts(variant, motion, { moving, extra, regional });
  const extension = engineExtension(extra);
  if (extension) casselLayout(components);
  if (extra) extendTender(components, extra - extension, extra);
  for (const root of components)
    if (root.parent === 'g12')
      root.origin = p(
        extra / 2 - extension + (root.id === 'g12:engine' ? -inset : inset),
      );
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
]);
export function placedG12Parts(
  angle = 0,
  variant: G3Variant = 'model',
  motion: G3Motion = { rotation: 0 },
  moving = false,
  extra = 0,
) {
  return g12Assembly(angle, variant, motion, moving, 0, extra).map((w) => ({
    ...w,
    shapes: w.shapes.map((shape) => {
      const color = prussian.get(shape.color);
      return color === undefined ? shape : { ...shape, color };
    }),
  }));
}
export const placedG12MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedG12Parts(a, v, m, true).filter(isG12MovingPart);
