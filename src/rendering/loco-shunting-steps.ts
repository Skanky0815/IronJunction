import { SHUNTER_LOCO_SLOTS } from '../shared/shunter-platforms';
import { point, type Part } from './modular/assembly';
import { wagonEndStep } from './goods-wagon-steps';
import { LOCO_PAINT } from './loco-paint';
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

    if (slot.beam === null) return [];
    const unit = name === 'front' ? 'engine' : 'tender';
    return [
      {
        id: `${root}:shunt-step:${name}`,
        parent: component ? `${root}:${unit}` : root,
        origin: point(slot.beam),
        shapes: [-1, 1].flatMap((side) =>
          wagonEndStep(end, side, 'none', LOCO_PAINT.red, LOCO_PAINT.red),
        ),
      },
    ];
  });
}
