import type { P8Motion } from './p8-motion';
import type { P8Variant } from './p8-model';
export function p8BogieDrives(motion: P8Motion, variant: P8Variant) {
  return {
    leadingYaw:
      motion.leadingYaw ??
      (variant === 'bogie-left' ? -0.12 : variant === 'bogie-right' ? 0.12 : 0),
    tenderRearYaw: motion.tenderRearYaw ?? 0,
    tenderFrontYaw: motion.tenderFrontYaw ?? 0,
  };
}
