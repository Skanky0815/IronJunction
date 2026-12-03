import { attachLabSearch, publishLabSearch } from './asset-lab-search';
import { isCrane, isRailVehicle } from './asset-lab-catalogue';
import type { AssetKind, LabState } from './asset-lab-state';
import { defaults, LABELS, nextAsset, saveAssets } from './asset-lab-state';
import { craneLanternAspect } from '../rendering/water-crane-state';
import type { CraneSwingDirection } from '../rendering/water-crane-state';
import { labCraneFrame } from './asset-lab-drawing';
export const input = (id: string) =>
  document.querySelector<HTMLInputElement>(`#${id}`)!;
export const button = (id: string) =>
  document.querySelector<HTMLButtonElement>(`#${id}`)!;
const phaseNames = {
  rest: 'Ruhelage',
  swing: 'Ausschwenken',
  fill: 'Wasser fassen',
  return: 'Rückschwenken',
  unreachable: 'Kein erreichbarer T3-Füllpunkt',
};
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
  button('side').disabled = !a || !isCrane(a.kind);
}
export function publishLab(state: LabState) {
  publishLabSearch(state);
  publishSelection(state);
  input('zoom').value = String(state.zoom);
  input('time').value = String(state.elapsed ?? 0);
  document.querySelector('#elapsed')!.textContent =
    `${(state.elapsed ?? 0).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
  button('play').textContent = state.playing ? 'Pausieren' : 'Abspielen';
  const cranes = state.assets.filter((a) => isCrane(a.kind));
  document.querySelector('#phase')!.textContent =
    cranes
      .map((a) => {
        const frame = labCraneFrame(a, state);
        return `${a.id}: ${phaseNames[frame.phase]} · Laterne ${craneLanternAspect(frame.angle) === 'white' ? 'weiß' : 'rot'}`;
      })
      .join(' · ') || 'Kein Wasserkran platziert';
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
      : Math.max(id === 'x' ? -80 : -20, Math.min(id === 'x' ? 80 : 20, n));
  if (state.snap && isRailVehicle(a.kind) && id === 'y') a.y = 0;
}

export function attachLabControls(state: LabState, update: () => void) {
  const change = () => {
    saveAssets(state);
    update();
  };
  attachPlacement(state, change);
  attachLabSearch(state, change);
  attachView(state, update);
  attachActions(state, change, update);
  attachPlayback(state, update);
  attachSwing(state, change, update);
}
function attachPlacement(state: LabState, change: () => void) {
  document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(
    (b) =>
      (b.onclick = () => {
        if (state.assets.length >= 24) return;
        const a = nextAsset(state, b.dataset.add as AssetKind);
        state.assets.push(a);
        state.selected = a.id;
        change();
      }),
  );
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
  input('time').oninput = () => {
    state.elapsed = Number(input('time').value);
    update();
  };
}
function attachActions(
  state: LabState,
  change: () => void,
  update: () => void,
) {
  button('turn').onclick = () => {
    const a = state.assets.find((a) => a.id === state.selected);
    if (a) a.angle = (a.angle + Math.PI) % (Math.PI * 2);
    change();
  };
  button('remove').onclick = () => {
    state.assets = state.assets.filter((a) => a.id !== state.selected);
    state.selected = null;
    change();
  };
  button('reset').onclick = () => {
    resetLab(state);
    change();
  };
  button('stop').onclick = () => {
    state.elapsed = null;
    state.playing = false;
    update();
  };
}

function resetLab(state: LabState) {
  Object.assign(state, {
    assets: defaults(),
    selected: 'K01',
    panX: 0,
    panY: 0,
    zoom: 24,
    elapsed: null,
    playing: false,
  });
}

function attachPlayback(state: LabState, update: () => void) {
  let last = 0;
  const frame = (now: number) => {
    if (!state.playing) return;
    state.elapsed = Math.min(
      45,
      (state.elapsed ?? 0) + Math.min(0.1, (now - last) / 1000),
    );
    last = now;
    if (state.elapsed >= 45) state.playing = false;
    update();
    if (state.playing) requestAnimationFrame(frame);
  };
  button('play').onclick = () => {
    state.playing = !state.playing;
    if (state.elapsed === null || state.elapsed >= 45) state.elapsed = 0;
    if (state.playing) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
    update();
  };
}

function attachSwing(state: LabState, change: () => void, update: () => void) {
  document.querySelector<HTMLSelectElement>('#swing')!.onchange = (event) => {
    state.swingDirection = (event.target as HTMLSelectElement)
      .value as CraneSwingDirection;
    update();
  };
  button('side').onclick = () => {
    const a = state.assets.find(
      (a) => a.id === state.selected && isCrane(a.kind),
    );
    if (a) {
      a.y = a.y === 0 ? -3.8 : -a.y;
      change();
    }
  };
}
