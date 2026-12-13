import { T161 } from '../shared/t161-geometry';
import { locoSlot } from '../shared/shunter-platforms';
import {
  point as p,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';

export function t161Lamp(end: number, side: number) {
  return p(end < 0 ? -5.9 : 5.62, side * 1.04, end < 0 ? 1.75 : 1.61);
}
export function t161Light(end: number, side: number) {
  const lamp = t161Lamp(end, side);
  return { ...lamp, x: lamp.x + end * 0.13 };
}
export function t161CrewAnchors() {
  return {
    'crew:driver': p(-3.95, 0.95, 1.595),
    'crew:driver-rest': p(-3.58, 1.42, 2.76),
    'crew:fireman': p(-3.65, -0.85, 1.595),
  };
}

function anchorName(kind: string, suffix: string[], key: string, value: Vec3) {
  if (kind === 'sand') return value.x < 0 ? 'sand:rear' : 'sand:front';
  if (key.startsWith('tail:') || key.startsWith('buffer:')) return key;
  if (key === 'water:fill' || key === 'hatch:water' || key === 'door:hinge') {
    const side = value.y < 0 ? 'left' : 'right';
    return (key === 'water:fill' ? 'water' : key) + ':' + side;
  }
  return [key, ...suffix].join(':');
}
export function t161Root(parts: Part[], chassis: boolean): Part {
  const anchors: Record<string, Vec3> = {
    'motion:drive-axle': p(T161.axles[2], 0, T161.radius),
  };
  if (!chassis) Object.assign(anchors, t161CrewAnchors());
  for (const end of [-1, 1] as const) {
    const slot = locoSlot('Preußische T 16.1', end)!;
    anchors['shunter:' + end] = p(slot.x, end * slot.y, slot.z);
    T161.axles.forEach((x, i) => {
      anchors['wheel:' + i + ':' + end] = p(x, end * 0.7175, 0);
    });
  }
  for (const part of parts) {
    const [, kind, ...suffix] = part.id.split(':');
    for (const [key, value] of Object.entries(part.anchors ?? {})) {
      const name = anchorName(kind, suffix, key, value);
      anchors[name] = transform(value, part.origin, part.yaw ?? 0);
    }
  }
  return { id: 't161', origin: p(), shapes: [], anchors };
}
