import { overheadPreviewStatus } from './asset-lab-overhead';
import { coalPreviewStatus } from './asset-lab-coal';
import type { LabState } from './asset-lab-state';
import { definition } from './asset-lab-catalogue';
import { previewSpec } from './asset-lab-preview-model';
import { labCraneFrame } from './asset-lab-drawing';
import { craneLanternAspect } from '../rendering/water-crane-state';
const input = (id: string) =>
  document.querySelector<HTMLInputElement>(`#${id}`)!;
const button = (id: string) =>
  document.querySelector<HTMLButtonElement>(`#${id}`)!;
const select = () =>
  document.querySelector<HTMLSelectElement>('#preview-state')!;
const phases = {
  rest: 'Ruhelage',
  swing: 'Ausschwenken',
  fill: 'Wasser fassen',
  return: 'Rückschwenken',
  unreachable: 'Kein erreichbarer Füllpunkt',
};
export function publishPreview(state: LabState) {
  const a = state.assets.find((a) => a.id === state.selected),
    spec = a ? previewSpec(a.kind) : null;
  document.querySelector('#preview-title')!.textContent =
    spec?.title ?? 'Animationstest';
  document.querySelector('#preview-caption')!.textContent = a
    ? `${a.id} · ${definition(a.kind).label}`
    : 'Ein Objekt auswählen.';
  document.querySelector<HTMLElement>('#preview-empty')!.hidden =
    !!spec && spec.kind !== 'none';
  document.querySelector<HTMLElement>('#coal-controls')!.hidden =
    spec?.kind !== 'coal';
  document.querySelector<HTMLElement>('#crane-controls')!.hidden =
    spec?.kind !== 'crane';
  document.querySelector<HTMLElement>('#preview-states')!.hidden =
    !spec?.states.length;
  document.querySelector<HTMLElement>('#timeline-controls')!.hidden =
    !spec?.duration;
  document.querySelector('#preview-states label')!.textContent =
    CHOICE_LABELS[spec?.kind ?? ''] ?? 'Stellung';
  publishStateOptions(spec?.states ?? [], state);
  publishTimeline(state, spec?.duration ?? 0);
  document.querySelector('#phase')!.textContent = previewStatus(state);
  document.documentElement.dataset.previewObject = a?.id ?? '';
  document.documentElement.dataset.previewKind = spec?.kind ?? 'none';
}
function publishStateOptions(
  states: { value: string; label: string }[],
  state: LabState,
) {
  const control = select(),
    key = JSON.stringify(states);
  if (control.dataset.choices !== key) {
    control.replaceChildren();
    for (const choice of states) {
      const option = document.createElement('option');
      option.value = choice.value;
      option.textContent = choice.label;
      control.appendChild(option);
    }
    control.dataset.choices = key;
  }
  control.value = state.previewValue;
}
function publishTimeline(state: LabState, duration: number) {
  input('time').max = String(duration);
  input('time').step = duration === 45 ? '0.1' : '0.01';
  input('time').value = String(state.elapsed ?? 0);
  document.querySelector('#elapsed')!.textContent =
    `${(state.elapsed ?? 0).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} s`;
  button('play').textContent = state.playing ? 'Pausieren' : 'Abspielen';
  button('stop').textContent = duration === 45 ? 'Ruhelage' : 'Grundstellung';
  document.querySelector<HTMLSelectElement>('#swing')!.value =
    state.swingDirection;
}
function craneStatus(state: LabState, id: string) {
  const a = state.assets.find((a) => a.id === id)!,
    frame = labCraneFrame(a, state);
  return `${id}: ${phases[frame.phase]} · Laterne ${craneLanternAspect(frame.angle) === 'white' ? 'weiß' : 'rot'}`;
}
export function attachPreview(state: LabState, update: () => void) {
  const play = attachPlayback(state, update);
  input('time').oninput = () => {
    state.elapsed = Number(input('time').value);
    update();
  };
  select().onchange = () => selectPreview(state, update, play);
  button('stop').onclick = () => {
    const a = state.assets.find((a) => a.id === state.selected);
    if (!a) return;
    state.elapsed = null;
    state.playing = false;
    state.previewValue = previewSpec(a.kind).states[0]?.value ?? 'halt';
    update();
  };
}
function attachPlayback(state: LabState, update: () => void) {
  let last = 0,
    pending: number | null = null;
  const duration = () => selectedDuration(state);
  const schedule = () => {
    if (pending === null) pending = requestAnimationFrame(frame);
  };
  const frame = (now: number) => {
    pending = null;
    const limit = duration();
    if (!state.playing || !limit) return;
    state.elapsed = Math.min(
      limit,
      (state.elapsed ?? 0) + Math.min(0.1, (now - last) / 1000),
    );
    last = now;
    if (state.elapsed >= limit) state.playing = false;
    update();
    if (state.playing) schedule();
  };
  return attachPlayButton(state, update, duration, (playing) => {
    if (playing) {
      last = performance.now();
      schedule();
    } else if (pending !== null) {
      cancelAnimationFrame(pending);
      pending = null;
    }
  });
}
function attachPlayButton(
  state: LabState,
  update: () => void,
  duration: () => number | null,
  toggle: (playing: boolean) => void,
) {
  const play = () => {
    const limit = duration();
    if (!limit) return;
    state.playing = !state.playing;
    if (state.elapsed === null || state.elapsed >= limit) state.elapsed = 0;
    toggle(state.playing);
    update();
  };
  button('play').onclick = play;
  return play;
}

function selectedDuration(state: LabState) {
  const a = state.assets.find((a) => a.id === state.selected);
  return a ? previewSpec(a.kind).duration : null;
}

function previewStatus(state: LabState) {
  const a = state.assets.find((a) => a.id === state.selected);
  if (!a) return '';
  const spec = previewSpec(a.kind);
  if (spec.kind === 'unloading') return overheadPreviewStatus(a, state);
  if (spec.kind === 'coal') return coalPreviewStatus(a, state);
  if (spec.kind === 'crane') return craneStatus(state, a.id);
  return spec.states.find((c) => c.value === state.previewValue)?.label ?? '';
}

function selectPreview(state: LabState, update: () => void, play: () => void) {
  const a = state.assets.find((a) => a.id === state.selected);
  if (!a) return;
  const choice = previewSpec(a.kind).states.find(
    (c) => c.value === select().value,
  );
  if (!choice) return;
  const oldTime = state.elapsed;
  state.previewValue = choice.value;
  state.elapsed = null;
  state.playing = false;
  if (/^(study|drive|wire)-/.test(definition(a.kind).object?.variant ?? '')) {
    const duration = previewSpec(a.kind).duration!;
    state.elapsed =
      oldTime !== null && oldTime < duration ? duration - oldTime : 0;
    play();
  } else update();
}

const CHOICE_LABELS: Record<string, string> = {
  coal: 'Bansenvorrat',
  building: 'Ausführung',
};
