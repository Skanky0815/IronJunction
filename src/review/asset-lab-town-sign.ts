import { townOptions } from '../rendering/town-house-layout';
import type { LabState } from './asset-lab-state';
export function attachTownSign(
  panel: HTMLElement,
  state: LabState,
  change: () => void,
) {
  const label = document.createElement('label'),
    input = document.createElement('input');
  label.textContent = 'Ladenschild';
  input.id = 'town-sign';
  input.maxLength = 48;
  input.type = 'text';
  let pending: ReturnType<typeof setTimeout>;
  input.oninput = () => {
    const asset = selected(state);
    if (!asset) return;
    asset.signText = input.value.trim().slice(0, 48);
    clearTimeout(pending);
    pending = setTimeout(change, 180);
  };
  label.append(input);
  panel.append(label);
}
const selected = (state: LabState) =>
  state.assets.find(
    (a) =>
      a.id === state.selected &&
      a.kind.startsWith('town:') &&
      townOptions(a.kind).use === 'shop',
  );
export function publishTownSign(state: LabState) {
  const input = document.querySelector<HTMLInputElement>('#town-sign');
  if (!input) return;
  const asset = selected(state);
  input.disabled = !asset;
  if (document.activeElement !== input)
    input.value = asset?.signText ?? (asset ? 'KOLONIALWAREN' : '');
}
