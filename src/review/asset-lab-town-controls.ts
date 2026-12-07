import { townRandomKey } from '../rendering/town-house-random';
import { attachTownSign, publishTownSign } from './asset-lab-town-sign';
import {
  TOWN_CHOICES,
  TOWN_FIELDS,
  townOptions,
  townKey,
  type TownOptions,
} from '../rendering/town-house-layout';
import { townSetup } from './asset-lab-town';
import { LABELS as ASSET_LABELS } from './asset-lab-state';
import { definition } from './asset-lab-catalogue';
import type { LabState } from './asset-lab-state';
const LABELS = {
  floors: 'Geschosse',
  entrance: 'Haustür',
  cellar: 'Sockel',
  doorColor: 'Türfarbe',
  use: 'Erdgeschoss',
  tower: 'Eckturm',
  roofDetail: 'Dachaufbau',
  form: 'Bauform',
  windows: 'Fenster',
  bay: 'Erker',
  roof: 'Dach',
  palette: 'Fassade',
  decor: 'Verzierungen',
};
export function attachTownControls(state: LabState, change: () => void) {
  if (!townSetup()) return;
  const panel = document.createElement('fieldset');
  panel.id = 'town-controls';
  const legend = document.createElement('legend');
  legend.textContent = 'Stadthaus kombinieren';
  panel.append(legend);
  for (const field of TOWN_FIELDS) addChoice(panel, field, state, change);
  const mix = document.createElement('button');
  mix.type = 'button';
  mix.id = 'town-mix';
  mix.textContent = 'Neue Mischung';
  let sequence = 17;
  mix.onclick = () => {
    const asset = selectedTown(state);
    if (!asset) return;
    sequence = (sequence * 109 + 37) >>> 0;
    asset.kind = townRandomKey(townOptions(asset.kind).form, sequence);
    ASSET_LABELS[asset.kind] = definition(asset.kind).label;
    change();
  };
  panel.append(mix);
  attachTownSign(panel, state, change);
  document.querySelector('.toolbar')!.after(panel);
}
function addChoice(
  panel: HTMLElement,
  field: keyof TownOptions,
  state: LabState,
  change: () => void,
) {
  const label = document.createElement('label'),
    select = document.createElement('select');
  label.textContent = LABELS[field] + ' ';
  select.id = 'town-' + field;
  for (const [value, text] of Object.entries(TOWN_CHOICES[field]))
    select.add(new Option(text, value));
  select.onchange = () => {
    const asset = selectedTown(state);
    if (!asset) return;
    asset.kind = townKey({ ...townOptions(asset.kind), [field]: select.value });
    ASSET_LABELS[asset.kind] = definition(asset.kind).label;
    change();
  };
  label.append(select);
  panel.append(label);
}
const selectedTown = (state: LabState) =>
  state.assets.find(
    (a) => a.id === state.selected && a.kind.startsWith('town:'),
  );
export function publishTownControls(state: LabState) {
  if (!townSetup()) return;
  publishTownSign(state);
  const asset = selectedTown(state),
    options = asset && townOptions(asset.kind);
  for (const field of TOWN_FIELDS) {
    const select = document.querySelector<HTMLSelectElement>('#town-' + field);
    if (!select) continue;
    select.disabled =
      !options || (field === 'tower' && options.form !== 'corner');
    if (field === 'bay')
      for (const option of select.options)
        option.disabled =
          options?.form === 'corner' &&
          option.value !== 'none' &&
          !option.value.startsWith('balcony');
    if (field === 'roof')
      for (const option of select.options)
        option.disabled =
          (options?.form === 'row' && option.value === 'hip') ||
          (options?.form === 'corner' && option.value === 'gable');
    if (options) select.value = options[field];
  }
  const mix = document.querySelector<HTMLButtonElement>('#town-mix');
  if (mix) mix.disabled = !asset;
}
