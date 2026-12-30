import { G80 } from '../shared/g80-geometry';
import { point, type Part } from './modular/assembly';
import { G81, g81Part } from './g81-spec';
import { tube } from './platform-primitives';
import { shortFrame } from './g80-tender';
import { g81Anchors } from './g81-anchors';
import type { G81Variant } from './g81-model';

const delta = -2 * G80.shift;
const rearParts =
  /^g81:(rear-buffer-beam|coupling:rear|lamp:-1:|shunt-step:rear)/;
export function keepShortPart(q: Part) {
  return !/^g81:(sand-box:0|sand-lid:0|long-tank:left|air-reservoir|cab-right-tank|small-right-tank|boiler-pipes)$/.test(
    q.id,
  );
}
function offsetPart(q: Part, dx: number) {
  return { ...q, origin: { ...q.origin, x: q.origin.x + dx } };
}
export function shortPart(q: Part): Part {
  if (q.id === 'g81:engine' || q.id === 'g81:tender')
    return { ...q, origin: point(G80.shift) };
  if (/^g81:(drawbar|fall-plate)$/.test(q.id))
    return offsetPart(q, G80.jointOffset);
  if (
    /^g81:(cab-|firebox|boiler-backhead|safety-valves|second-cab-fitting)/.test(
      q.id,
    )
  )
    return offsetPart(q, G80.cabOffset);
  if (q.id === 'g81:water-lid')
    return { ...q, origin: point(G80.water.x, 0, G80.water.z - 0.085) };
  if (q.id === 'g81:tender-frame') return shortFrame();
  if (rearParts.test(q.id))
    return { ...q, origin: { ...q.origin, x: q.origin.x + delta } };
  if (q.parent === 'g81:tender' && q.id.startsWith('g81:wheel:')) {
    const i = G81.tenderAxles.indexOf(q.origin.x);
    return { ...q, origin: point(G80.axles[i]) };
  }
  if (q.id.startsWith('g81:nameplate:'))
    return { ...q, origin: point(-0.15, 0, 0.22) };
  if (q.id === 'g81:chimney') return earlyStack();
  if (q.id === 'g81:steam-dome') return { ...q, origin: point(-0.49) };
  return q;
}
function earlyStack() {
  const at = (z: number) => point(7.34, 0, z);
  return g81Part('chimney', [
    tube(at(3.28), at(3.44), 0.29, G81.black),
    tube(at(3.44), at(3.56), 0.22, G81.black),
    tube(at(3.56), at(4.14), 0.18, G81.black),
    tube(at(4.14), at(4.21), 0.221, G81.black),
  ]);
}
export function shortAnchors(variant: G81Variant) {
  const anchors = g81Anchors(variant);
  delete anchors['sand:rear'];
  delete anchors['hatch:sand:rear'];
  for (const [id, p] of Object.entries(anchors)) {
    if (id.startsWith('wheel:engine:'))
      p.x = G80.drivers[Number(id.split(':')[2])];
    else if (id.startsWith('wheel:tender:'))
      p.x = G80.axles[Number(id.split(':')[2])];
    else if (id === 'water:center') Object.assign(p, G80.water);
    else if (id === 'hatch:water')
      Object.assign(p, point(G80.water.x + 0.28, 0, 2.36));
    else if (id === 'coal:fill') Object.assign(p, G80.coal);
    else if (id === 'smoke:chimney') p.z = 4.21;
    else if (id.startsWith('tail:tender:'))
      Object.assign(p, { x: -6.72, z: 2.52 });
    else if (p.x < -7) p.x += delta;
    else if (id.includes('drawbar') || id.startsWith('crew:tender:'))
      p.x += G80.jointOffset;
    else if (/^(crew|fitting):/.test(id)) p.x += G80.cabOffset;
    p.x += G80.shift;
  }
  return anchors;
}
