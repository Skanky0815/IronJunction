import { g12Lamp } from './g12-anchors';
import { lamp, g81LampPosition } from './g81-details';
import { part } from './g12-spec';
import { point as p } from './modular/assembly';
import { box } from './platform-primitives';
import { LOCO_PAINT as c } from './loco-paint';
export function lightPair(
  end: number,
  s: number,
  parent: string,
  early: boolean,
) {
  const at = g12Lamp(end, s, early),
    from = g81LampPosition(end, s);
  const { x, y, z } = at;
  const width = early ? 0.24 : end > 0 ? 0.16 : 0.33;
  const left = x - (early ? 0.16 : 0.08);
  const shapes = [box(left, y - 0.085, z - 0.23, width, 0.17, 0.035, c.black)];
  if (early)
    shapes.push(box(x - 0.15, y - 0.085, z - 0.23, 0.035, 0.17, 0.18, c.black));
  else
    shapes.push(
      box(x - 0.054, y - 0.052, 1.18, 0.108, 0.104, z - 1.38, c.black),
    );
  const bracket = part('lamp-bracket:' + end + ':' + s, shapes, parent);
  return [
    bracket,
    {
      ...lamp(end, s),
      parent: 'g12:' + parent,
      id: 'g12:lamp:' + end + ':' + s,
      origin: p(at.x - from.x, at.y - from.y, at.z - from.z),
    },
  ];
}
