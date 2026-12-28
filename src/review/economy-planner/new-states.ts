import { addDraft } from './draft-store';
import { lineId, type Draft } from './model';
import { FOCUS_GOODS } from './states';
import { statesDraft } from './states-draft';
import type { Planner } from './use-planner';

const STAR = ['ort-Berlin~ort-Königsberg', 'ort-Berlin~ort-Dresden'];

export function hasOldStates({ standalone, regions, lines }: Draft) {
  if (!standalone) return false;
  const ids = lines.map((l) => lineId(l.a, l.b));
  return !regions?.length || STAR.every((id) => ids.includes(id));
}

export function openNewStates(planner: Planner) {
  planner.changeLibrary((l) =>
    addDraft(l, (id) => statesDraft(id, 'Länder mit Strecken')),
  );
  planner.setFilter(FOCUS_GOODS);
}
