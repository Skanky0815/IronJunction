import { SHUNTER_LOCO_SLOTS } from '../shared/shunter-platforms';
import { point, type Part } from './modular/assembly';
import { wagonEndStep, type GripMount } from './goods-wagon-steps';
import { LOCO_PAINT } from './loco-paint';
export function locoGrip(model: string, end: number): GripMount {
  if (end > 0) return 'none';
  switch (model) {
    case 'Preußische T 3':
      return { x: 0, y: 1.235 };
    case 'Preußische T 11':
      return { x: 0, y: 1.24, bottom: 1.63 };
    case 'Preußische T 16.1':
      return { x: 0.075, y: 1.38, bottom: 1.59 };
    default:
      return 'none';
  }
}
export function locoShuntingSteps(
  model: string,
  root: string,
  component: boolean,
): Part[] {
  const slots = SHUNTER_LOCO_SLOTS[model];
  if (!slots) return [];
  return (['front', 'rear'] as const).map((name) => {
    const slot = slots[name],
      end = name === 'front' ? 1 : -1;

    const unit = name === 'front' ? 'engine' : 'tender';
    return {
      id: `${root}:shunt-step:${name}`,
      parent: component ? `${root}:${unit}` : root,
      origin: point(slot.beam),
      shapes: [-1, 1].flatMap((side) =>
        wagonEndStep(
          end,
          side,
          locoGrip(model, end),
          LOCO_PAINT.red,
          LOCO_PAINT.red,
          LOCO_PAINT.green,
        ),
      ),
    };
  });
}
