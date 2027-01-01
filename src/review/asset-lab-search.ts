import { townRandomForm, townRandomKey } from '../rendering/town-house-random';
import { definition } from './asset-lab-catalogue';
import { LABELS } from './asset-lab-state';
import { LAB_CATALOGUE } from './asset-lab-catalogue';
import { nextAsset } from './asset-lab-state';
import type { LabState } from './asset-lab-state';
const normalize = (s: string) =>
  s.toLocaleLowerCase('de-DE').replace(/[.\s·-]/g, '');
const field = () => document.querySelector<HTMLInputElement>('#asset-search')!;
const button = () =>
  document.querySelector<HTMLButtonElement>('#place-search')!;
const group = () =>
  document.querySelector<HTMLSelectElement>('#asset-category')!;
const choices = () =>
  Object.entries(LAB_CATALOGUE).filter(
    ([, d]) => group().value === 'all' || d.category === group().value,
  );
function match() {
  const value = field().value;
  const query = normalize(value);
  const items = choices();
  return (
    items.find(([id, d]) => id === value || normalize(d.label) === query) ??
    items.find(
      ([, d]) =>
        d.label.startsWith('Lok · Preußische ') &&
        normalize(d.label.replace('Preußische ', '')) === query,
    )
  );
}
export function publishLabSearch(state: LabState) {
  const found = match();
  button().disabled = !found || state.assets.length >= 24;
  document.querySelector('#search-result')!.textContent = found
    ? `${found[1].label} · bereit zum Platzieren`
    : `${choices().length} Einträge · Bauarten ohne Bild werden vereinfacht dargestellt`;
}
function refresh(state: LabState) {
  const list = document.querySelector('#asset-options')!;
  list.replaceChildren();
  for (const [, d] of choices()) {
    const option = document.createElement('option');
    option.value = d.label;
    list.appendChild(option);
  }
  publishLabSearch(state);
}
export function attachLabSearch(state: LabState, change: () => void) {
  group().onchange = () => refresh(state);
  field().oninput = () => publishLabSearch(state);
  button().onclick = () => {
    const found = match();
    if (!found || state.assets.length >= 24) return;
    const form = townRandomForm(found[0]);
    const key = form
      ? townRandomKey(form, crypto.getRandomValues(new Uint32Array(1))[0])
      : found[0];
    const a = nextAsset(state, key);
    LABELS[key] = definition(key).label;
    state.assets.push(a);
    state.selected = a.id;
    change();
    publishLabSearch(state);
  };
  refresh(state);
}
