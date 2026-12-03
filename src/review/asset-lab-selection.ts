import { LABELS } from './asset-lab-state';
import type { LabState } from './asset-lab-state';
const list = () => document.querySelector<HTMLSelectElement>('#placed-assets')!;
export function publishPlacedAssets(state: LabState) {
  const select = list(),
    key = JSON.stringify(state.assets.map((a) => [a.id, a.kind]));
  if (select.dataset.items !== key) {
    select.replaceChildren();
    for (const a of state.assets) {
      const option = document.createElement('option');
      option.value = a.id;
      option.textContent = `${a.id} · ${LABELS[a.kind]}`;
      select.appendChild(option);
    }
    select.dataset.items = key;
  }
  select.value = state.selected ?? '';
  document.querySelector('#placed-count')!.textContent = String(
    state.assets.length,
  );
}
function removeSelected(state: LabState, change: () => void) {
  const index = state.assets.findIndex((a) => a.id === state.selected);
  if (index < 0) return;
  state.assets.splice(index, 1);
  state.selected =
    state.assets[Math.min(index, state.assets.length - 1)]?.id ?? null;
  change();
}
function editing(event: KeyboardEvent) {
  if (!(event.target instanceof HTMLElement)) return false;
  return (
    event.target.isContentEditable ||
    (event.target.closest('input,textarea,select') !== null &&
      event.target !== list())
  );
}
export function attachLabSelection(
  state: LabState,
  change: () => void,
  update: () => void,
) {
  list().onchange = () => {
    state.selected = list().value || null;
    update();
  };
  document.querySelector<HTMLButtonElement>('#remove')!.onclick = () =>
    removeSelected(state, change);
  window.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      editing(event)
    )
      return;
    if (!['Delete', 'Backspace'].includes(event.key)) return;
    event.preventDefault();
    removeSelected(state, change);
  });
}
