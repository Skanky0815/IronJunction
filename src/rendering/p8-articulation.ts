import { P8_TENDER_GAP } from '../shared/p8-geometry';
import type { Part } from './modular/assembly';
import type { P8Motion } from './p8-motion';
export function p8Articulate(parts: Part[], motion: P8Motion) {
  const shifts = new Map([
    ['p8:leading', motion.leadingShift],
    ['p8:tender-bogie:rear', motion.tenderRearShift],
    ['p8:tender-bogie:front', motion.tenderFrontShift],
  ]);
  return parts.map((p) => {
    const shift =
      p.id === 'p8:tender' ? { x: -P8_TENDER_GAP, y: 0 } : shifts.get(p.id);
    return shift
      ? {
          ...p,
          origin: {
            ...p.origin,
            x: p.origin.x + shift.x,
            y: p.origin.y + shift.y,
          },
        }
      : p;
  });
}
