import {
  createWireChannel,
  createWireUnderpassStudy,
} from '../rendering/tracks/wire-channel-drawing';
import type { Container } from '../rendering/scene';
import type { LabView } from './asset-lab-drawing';
import type { LabPreviewState } from './asset-lab-state';
import { createWireTransmission } from '../rendering/tracks/wire-transmission-drawing';
import type { WireKit } from '../rendering/tracks/wire-transmission-kit';
import { turnoutStudyNetwork } from '../rendering/tracks/turnout-study-network';
import { turnoutEquipmentAnchors } from '../rendering/tracks/turnout-anchors';

export function drawWireStudy(
  root: Container,
  variant: string,
  preview: LabPreviewState,
  yaw: number,
  view: LabView,
) {
  if (drawChannel(root, variant, yaw, view)) return;
  const n = turnoutStudyNetwork(-1, preview.value === 'branch');
  const sw = n.switches[0];
  root.addChild(
    createWireTransmission(
      n,
      sw,
      {
        yaw,
        pivot: turnoutEquipmentAnchors(n, sw, 'left').drive,
        side: 'left',
        elapsed: preview.elapsed,
      },
      { ...view.coalMaterials, ...view.platformMaterials },
      variant.slice(5) as WireKit,
    ),
  );
}

function drawChannel(
  root: Container,
  variant: string,
  yaw: number,
  view: LabView,
) {
  const materials = { ...view.coalMaterials, ...view.platformMaterials };
  if (variant === 'wire-underpass')
    root.addChild(createWireUnderpassStudy(yaw, materials));
  else if (variant === 'wire-channel' || variant === 'wire-duct')
    root.addChild(
      createWireChannel(
        variant === 'wire-duct' ? 'duct' : 'channel',
        yaw,
        materials,
      ),
    );
  else return false;
  return true;
}
