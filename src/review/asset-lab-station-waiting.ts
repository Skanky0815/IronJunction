import {
  stationPeopleSetup,
  stationSceneLabels,
} from './asset-lab-station-people';
import type { LabState } from './asset-lab-state';
export function attachStationWaitingControls(
  state: LabState,
  update: () => void,
) {
  if (!stationPeopleSetup()) return;
  const label = document.createElement('label'),
    select = document.createElement('select');
  label.className = 'station-occupancy';
  label.append('Wartende: ');
  select.id = 'station-occupancy';
  select.setAttribute('aria-label', 'Wartende Fahrgäste');
  for (const [value, text] of Object.entries(stationSceneLabels))
    select.add(new Option(text, value));
  select.addEventListener('change', () => {
    const scene = state.assets.find((a) =>
      a.kind.startsWith('personnel:station-'),
    );
    if (!scene) return;
    scene.kind = `personnel:${select.value}`;
    state.selected = scene.id;
    update();
  });
  label.append(select);
  document.querySelector('.toolbar')!.append(label);
}
export function publishStationWaiting(state: LabState) {
  const select =
    document.querySelector<HTMLSelectElement>('#station-occupancy');
  if (!select) return;
  const scene = state.assets.find((a) =>
    a.kind.startsWith('personnel:station-'),
  );
  select.disabled = !scene;
  if (scene) select.value = scene.kind.split(':')[1];
}
