import type { Network, Signal } from '../shared/types';
import { controlsGroup, distantMain, slotMain } from './interlocking-system';

function identifiers(entries: readonly { id: string }[], kind: string) {
  const ids = new Set<string>();
  for (const { id } of entries) {
    if (!id || ids.has(id))
      throw Error(`Ungültige oder doppelte Kennung: ${kind} ${id}`);
    ids.add(id);
  }
  return ids;
}

function checkSwitches(n: Network) {
  const available = identifiers(n.switches, 'Weiche');
  for (const box of n.interlockings) {
    for (const id of box.switchIds)
      if (!available.delete(id))
        throw Error(
          `Unbekannte oder mehrfach zugeordnete Weiche ${id} in ${box.id}.`,
        );
  }
  for (const sw of n.switches) {
    if (!!sw.hand !== available.has(sw.id) || !sw.branches.includes(sw.active))
      throw Error('Ungültiger Weichenplan: ' + sw.id);
  }
}

function checkGroup(n: Network, s: Signal) {
  if (
    s.groupEdges &&
    (s.kind !== 'semaphore' ||
      !s.groupEdges.length ||
      s.groupEdges.some((id) => !Object.hasOwn(n.edges, id)))
  )
    throw Error('Ungültige Gleisgruppe für Signal ' + s.id);
  if (
    s.kind === 'ground' &&
    n.signals.filter((main) => controlsGroup(main, s)).length > 1
  )
    throw Error('Mehrdeutige Gruppenausfahrt für ' + s.id);
}

function checkSignal(n: Network, s: Signal, boxes: Set<string>) {
  if (
    !boxes.has(s.interlockingId) ||
    !Object.hasOwn(n.edges, s.position.edgeId)
  )
    throw Error('Fehlendes Stellwerk oder Gleis für Signal ' + s.id);
  if (s.kind === 'distant' && !distantMain(n, s))
    throw Error('Fehlendes Hauptsignal für Vorsignal ' + s.id);
  if (s.trainControlledBy && !slotMain(n, s))
    throw Error('Ungültige Hauptsignalzuordnung für ' + s.id);
  checkGroup(n, s);
}

export function applyInterlockingPlan(n: Network) {
  const boxes = identifiers(n.interlockings, 'Stellwerk');
  checkSwitches(n);
  identifiers(n.signals, 'Signal');
  for (const s of n.signals) checkSignal(n, s, boxes);
  n.signals = n.signals.map((s) =>
    s.kind === 'ground' ? { ...s, form: slotMain(n, s) ? 'mast' : 'low' } : s,
  );
}
