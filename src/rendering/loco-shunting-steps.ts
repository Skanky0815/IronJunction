import { SHUNTER_LOCO_SLOTS } from '../shared/shunter-platforms';
import type { LocoSlot } from '../shared/shunter-platforms';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { LOCO_PAINT } from './loco-paint';

const FRAME_Y = 1.05;

function stepShapes(slot: LocoSlot, side: number, end: number) {
  const y = side * slot.y,
    x = slot.x,
    top = slot.z,
    mount = top + 0.27,
    grab = x + end * 0.16;
  const red = LOCO_PAINT.red;
  return [
    box(x - 0.17, y - 0.12, top - 0.04, 0.34, 0.24, 0.04, red),
    tube(point(x, y, top), point(x, y, mount), 0.024, red),
    tube(point(x, side * FRAME_Y, mount), point(x, y, mount), 0.024, red),
    tube(point(grab, y, top + 0.45), point(grab, y, top + 1.05), 0.022, red),
    tube(
      point(grab, side * FRAME_Y, top + 0.45),
      point(grab, y, top + 0.45),
      0.02,
      red,
    ),
    tube(
      point(grab, side * FRAME_Y, top + 1.05),
      point(grab, y, top + 1.05),
      0.02,
      red,
    ),
  ];
}

export function locoShuntingSteps(
  model: string,
  root: string,
  component: boolean,
): Part[] {
  const slots = SHUNTER_LOCO_SLOTS[model];
  if (!slots) return [];
  return (['front', 'rear'] as const).flatMap((name) => {
    const slot = slots[name],
      end = name === 'front' ? 1 : -1;
    if (slot.existing) return [];
    const unit = name === 'front' ? 'engine' : 'tender';
    return [
      {
        id: `${root}:shunt-step:${name}`,
        parent: component ? `${root}:${unit}` : root,
        origin: point(),
        shapes: [-1, 1].flatMap((side) => stepShapes(slot, side, end)),
      },
    ];
  });
}
