import type { LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import {
  handSwitchHandles,
  containsHandSwitch,
} from '../rendering/hand-switch-hit';
import { lanternAngle } from '../rendering/switch-lantern-model';

export function clickLabHandSwitch(
  state: LabState,
  p: { x: number; y: number },
  update: () => void,
) {
  const asset = state.assets.find((a) => a.id === state.selected);
  if (!asset?.kind.startsWith('lantern:hand-')) return false;
  const side = asset.kind.endsWith('left') ? -1 : 1;
  const preview = objectPreview(state, asset);
  const angle = lanternAngle(side, preview.value === 'branch', preview.elapsed);
  const handles = handSwitchHandles(side, angle, asset.angle - Math.PI / 8, 1);
  if (
    !containsHandSwitch(
      { x: p.x - asset.x, y: p.y - asset.y },
      handles,
      state.zoom,
    )
  )
    return false;
  state.previewValue = preview.value === 'branch' ? 'straight' : 'branch';
  state.elapsed = null;
  state.playing = false;
  update();
  document.querySelector<HTMLButtonElement>('#play')!.click();
  return true;
}
