import { definition } from './asset-lab-catalogue';
import type { LabState } from './asset-lab-state';

const control = () =>
  document.querySelector<HTMLSelectElement>('#stretcher-side')!;

export function publishStretcher(state: LabState) {
  const asset = state.assets.find((a) => a.id === state.selected);
  const object = asset ? definition(asset.kind).object : undefined;
  document.querySelector<HTMLElement>('#stretcher-side-field')!.hidden =
    object?.type !== 'turnout' || !object.variant.startsWith('study-');
  control().value = asset?.stretcherSide ?? 'left';
}

export function attachStretcher(state: LabState, change: () => void) {
  control().onchange = () => {
    const asset = state.assets.find((a) => a.id === state.selected);
    if (!asset) return;
    asset.stretcherSide = control().value === 'right' ? 'right' : 'left';
    change();
  };
}
