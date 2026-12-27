import { depotSetup, depotZoom } from './asset-lab-depot';
import {
  attachTownControls,
  publishTownControls,
} from './asset-lab-town-controls';
import { townSetup, townZoom } from './asset-lab-town';
import { gmlSetup, gmlZoom } from './asset-lab-gml';
import { ssmlSetup, ssmlZoom } from './asset-lab-ssml';
import { flatWagonsSetup, flatWagonsZoom } from './asset-lab-flat-wagons';
import { hrmzSetup, hrmzZoom } from './asset-lab-hrmz';
import { pw4Setup, pw4Zoom } from './asset-lab-pw4';
import { ommkSetup, ommkZoom } from './asset-lab-ommk';
import {
  attachStationWaitingControls,
  publishStationWaiting,
} from './asset-lab-station-waiting';
import { attachP8MotionLabels } from './asset-lab-p8-motion-labels';
import { attachG81MotionLabels } from './asset-lab-g81-motion-labels';
import { attachT11MotionLabels } from './asset-lab-t11-motion-labels';
import { attachT3MotionLabels } from './asset-lab-t3-motion-labels';
import { g10Setup, g10Zoom } from './asset-lab-g10';
import { overheadSetup, overheadZoom } from './asset-lab-overhead-setup';
import { quarrySetup, quarryZoom } from './asset-lab-quarry';
import { sawmillSetup, sawmillZoom } from './asset-lab-sawmill';
import { publishStretcher, attachStretcher } from './asset-lab-stretcher';
import { boardsSetup, publishBoardExport } from './asset-lab-boards';
import { signalBoxSetup, signalBoxZoom } from './asset-lab-signal-box';
import { blockPostSetup, blockPostZoom } from './asset-lab-block-post';
import { bannerSetup } from './asset-lab-banner';
import { attachPreview, publishPreview } from './asset-lab-preview';
import { attachLabSelection, publishPlacedAssets } from './asset-lab-selection';
import { attachLabSearch, publishLabSearch } from './asset-lab-search';
import { isWaterCrane, isRailVehicle } from './asset-lab-catalogue';
import type { LabState } from './asset-lab-state';
import {
  coalSetup,
  groundSetup,
  defaults,
  LABELS,
  saveAssets,
} from './asset-lab-state';
import type { CraneSwingDirection } from '../rendering/water-crane-state';
export const input = (id: string) =>
  document.querySelector<HTMLInputElement>(`#${id}`)!;
export const button = (id: string) =>
  document.querySelector<HTMLButtonElement>(`#${id}`)!;

function publishSelection(state: LabState) {
  const a = state.assets.find((a) => a.id === state.selected);
  document.querySelector('#selection')!.textContent = a
    ? `${a.id} · ${LABELS[a.kind]}`
    : '–';
  for (const id of ['x', 'y', 'angle']) {
    const field = input(id);
    field.disabled = !a;
    if (document.activeElement !== field)
      field.value = a
        ? String(
            id === 'angle'
              ? Math.round((a.angle * 180) / Math.PI)
              : a[id as 'x' | 'y'],
          )
        : '';
  }
  for (const id of ['turn', 'remove']) button(id).disabled = !a;
  button('side').disabled = !a || !isWaterCrane(a.kind);
}
export function publishLab(state: LabState) {
  publishTownControls(state);
  publishStationWaiting(state);
  publishStretcher(state);
  publishBoardExport(state);
  publishLabSearch(state);
  publishSelection(state);
  publishPlacedAssets(state);
  input('zoom').value = String(state.zoom);
  for (const id of ['snap', 'anchors', 'grid'] as const)
    input(id).checked = state[id];
  publishPreview(state);
  document.querySelector('#count')!.textContent =
    `${state.assets.length} Assets`;
  document.documentElement.dataset.assetCount = String(state.assets.length);
  document.documentElement.dataset.selected = state.selected ?? '';
}
function editSelected(state: LabState, id: 'x' | 'y' | 'angle') {
  const a = state.assets.find((a) => a.id === state.selected);
  if (!a) return;
  const n = Number(input(id).value);
  if (!Number.isFinite(n)) return;
  a[id] =
    id === 'angle'
      ? (Math.max(-360, Math.min(360, n)) * Math.PI) / 180
      : Math.max(
          id === 'x' ? -80 : -20,
          Math.min(id === 'x' || townSetup() ? 80 : 20, n),
        );
  if (state.snap && isRailVehicle(a.kind) && id === 'y') a.y = 0;
}

export function attachLabControls(state: LabState, update: () => void) {
  const change = () => {
    saveAssets(state);
    update();
  };
  attachTownControls(state, change);
  attachStationWaitingControls(state, change);
  attachStretcher(state, change);
  attachPlacement(state, change);
  attachLabSearch(state, change);
  attachLabSelection(state, change, update);
  attachView(state, update);
  attachT3MotionLabels(update);
  attachT11MotionLabels(update);
  attachG81MotionLabels(update);
  attachP8MotionLabels(update);
  attachActions(state, change);
  attachPreview(state, update);
  attachSwing(state, change, update);
}
function attachPlacement(state: LabState, change: () => void) {
  for (const id of ['x', 'y', 'angle'] as const)
    input(id).onchange = () => {
      editSelected(state, id);
      change();
    };
}
function attachView(state: LabState, update: () => void) {
  for (const id of ['snap', 'anchors', 'grid'] as const)
    input(id).onchange = () => {
      state[id] = input(id).checked;
      update();
    };
  input('zoom').oninput = () => {
    state.zoom = Number(input('zoom').value);
    update();
  };
}
function attachActions(state: LabState, change: () => void) {
  button('turn').onclick = () => {
    const a = state.assets.find((a) => a.id === state.selected);
    if (a) a.angle = (a.angle + Math.PI) % (Math.PI * 2);
    change();
  };
  button('reset').onclick = () => {
    resetLab(state);
    change();
  };
}

function resetLab(state: LabState) {
  const assets = defaults();
  Object.assign(state, {
    previewId: null,
    previewValue: 'halt',
    previews: {},
    assets,
    selected: bannerSetup() ? null : (assets[0]?.id ?? null),
    panX: overheadSetup() ? 5 * overheadZoom() : 0,
    panY: overheadSetup() ? 8 * overheadZoom() : coalSetup() ? 130 : 0,
    zoom: resetZoom(),
    elapsed: null,
    playing: false,
  });
  if (g10Setup()) state.zoom = g10Zoom();
}

function attachSwing(state: LabState, change: () => void, update: () => void) {
  document.querySelector<HTMLSelectElement>('#swing')!.onchange = (event) => {
    state.swingDirection = (event.target as HTMLSelectElement)
      .value as CraneSwingDirection;
    update();
  };
  button('side').onclick = () => {
    const a = state.assets.find(
      (a) => a.id === state.selected && isWaterCrane(a.kind),
    );
    if (a) {
      a.y = a.y === 0 ? -3.8 : -a.y;
      change();
    }
  };
}

function resetZoom() {
  if (depotSetup()) return depotZoom();
  if (townSetup()) return townZoom();
  if (gmlSetup()) return gmlZoom();
  if (ssmlSetup()) return ssmlZoom();
  if (flatWagonsSetup()) return flatWagonsZoom();
  if (hrmzSetup()) return hrmzZoom();
  if (pw4Setup()) return pw4Zoom();
  if (ommkSetup()) return ommkZoom();
  return overheadSetup()
    ? overheadZoom()
    : quarrySetup()
      ? quarryZoom()
      : sawmillSetup()
        ? sawmillZoom()
        : signalBoxSetup()
          ? signalBoxZoom()
          : blockPostSetup()
            ? blockPostZoom()
            : bannerSetup()
              ? 18
              : groundSetup() || boardsSetup()
                ? 32
                : 24;
}
