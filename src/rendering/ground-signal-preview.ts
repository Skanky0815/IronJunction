import { createGroundSignal } from './ground-signal-drawing';
import type { GroundSignalVariant } from './ground-signal-model';
import { groundSignalAngle, GROUND_SIGNAL_CLEAR } from './ground-signal-motion';
import type { MaterialPalette } from './coal-materials';
export function createGroundSignalPreview(
  variant: GroundSignalVariant,
  clear: boolean,
  elapsed: number | null = null,
  yaw = -Math.PI / 8,
  mirrored = false,
  materials: MaterialPalette = {},
) {
  const drawing = createGroundSignal(variant, yaw, mirrored, materials);
  const target = clear ? GROUND_SIGNAL_CLEAR : 0;
  const angle =
    elapsed === null
      ? target
      : groundSignalAngle(clear ? 0 : GROUND_SIGNAL_CLEAR, target, elapsed);
  drawing.paint(angle);
  drawing.root.label +=
    ':' + (clear ? 'clear' : 'halt') + ':' + angle.toFixed(5);
  return drawing.root;
}
