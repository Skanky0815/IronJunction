import { drawWyeStudy } from './asset-lab-wye';
import { createTurnoutStudy } from '../rendering/tracks/turnout-study-drawing';
import type { StretcherSide } from '../rendering/tracks/stretcher-model';
import type { Container } from '../rendering/scene';
import type { LabView } from './asset-lab-drawing';
import type { LabPreviewState } from './asset-lab-state';
import { createMechanicalDrive } from '../rendering/tracks/mechanical-drive-drawing';
import { turnoutStudyNetwork } from '../rendering/tracks/turnout-study-network';
import { turnoutEquipmentAnchors } from '../rendering/tracks/turnout-anchors';

export function drawMechanicalDriveStudy(
  root: Container,
  variant: string,
  preview: LabPreviewState,
  yaw: number,
  view: LabView,
) {
  const n = turnoutStudyNetwork(-1, preview.value === 'branch');
  const sw = n.switches[0];
  const anchor = turnoutEquipmentAnchors(n, sw, 'left').drive;
  root.addChild(
    createMechanicalDrive(
      n,
      sw,
      {
        yaw,
        pivot: anchor,
        side: 'left',
        elapsed: preview.elapsed,
        open: variant === 'drive-open',
      },
      { ...view.coalMaterials, ...view.platformMaterials },
    ),
  );
}

export function drawSimpleTurnoutStudy(
  root: Container,
  variant: string,
  preview: LabPreviewState,
  yaw: number,
  view: LabView,
  side: StretcherSide,
) {
  if (variant === 'study-wye')
    return drawWyeStudy(root, preview, yaw, view, side);
  root.addChild(
    createTurnoutStudy(
      variant.endsWith('left') ? -1 : 1,
      yaw,
      preview.value === 'branch',
      { ...view.coalMaterials, ...view.platformMaterials },
      preview.elapsed,
      side,
    ),
  );
}
