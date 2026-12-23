import { earlyDrop } from './g12-spec';
import { cassel as c, g12 } from '../shared/g12-geometry';
import { point as p, type Part } from './modular/assembly';
import { wheelAnchors } from './g81-anchors';
const shifts: Record<string, number> = {
  'smokebox-door': c.extension,
  'inside-cylinder': c.extension,
  'leading-truck': c.leading - g12.leading,
  bell: c.extension,
  chimney: c.chimney - g12.chimney,
  'steam-cover': c.coverShift,
  'compact-cylinder': c.cylinderShift,
  'feed-pump': 0.28,
  'air-reservoir': 0.38,
  beam: c.extension,
  coupling: c.extension,
  lamp: c.extension,
  'lamp-bracket': c.extension,
  'shunt-step': c.extension,
};
export function casselAnchors(a: NonNullable<Part['anchors']>) {
  Object.assign(
    a,
    wheelAnchors(
      'engine',
      c.axles.map((x) => x + c.drive),
    ),
    wheelAnchors('leading', [c.leading]),
  );
  a['motion:drive-axle'] = p(c.drive, 0, c.radius);
  for (const [key, v] of Object.entries(a)) {
    if (/^(crew|fitting|smoke|sand|hatch):/.test(key)) {
      a[key] = {
        ...v,
        z: v.z - earlyDrop,
        x: key === 'smoke:chimney' ? c.chimney : v.x,
      };
    }
    if (/^(lamp|light|coupling|buffer)/.test(key))
      a[key] = { ...v, x: v.x + c.extension };
    if (key.startsWith('steam:cylinder'))
      a[key] = { ...v, x: v.x + c.cylinderShift };
  }
}
export function casselLayout(parts: Part[]) {
  for (const w of parts) {
    if (w.id === 'g12:engine' && w.anchors) casselAnchors(w.anchors);
    if (w.parent !== 'g12:engine') continue;
    const shift = shifts[w.id.split(':')[1]];
    if (shift) w.origin = { ...w.origin, x: w.origin.x + shift };
  }
}
