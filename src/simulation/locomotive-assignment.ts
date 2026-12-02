import type { GameState, ServiceId } from '../shared/types';
import { emit } from './engine-events';
import { locomotiveClass } from './locomotive-classes';
import {
  serviceLines,
  serviceLocomotive,
  type LocomotiveAssignment,
} from './train-services';

export function classAssignment(
  s: GameState,
  model: string,
  keep?: string,
): LocomotiveAssignment {
  const c = locomotiveClass(model);
  if (!c) throw Error('Unbekannte Lokbauart.');
  const [prefix, serial] = c.number.split(' · ');
  for (let n = 1; ; n++) {
    const id = `${c.key}-${String(n).padStart(2, '0')}`;
    if (!s.vehicles[id] || id === keep)
      return { id, model, number: `${prefix} · ${Number(serial) + n - 1}` };
  }
}

export function locomotiveChangeAllowed(s: GameState, service: ServiceId) {
  const t = s[service]!;
  const c = s.consists.find((c) => c.id === t.consistId);
  if (!c?.offstage) return false;
  return service === 'passenger'
    ? t.phase === 'scheduled'
    : ['scheduled', 'waiting', 'complete'].includes(t.phase);
}

export function assignLocomotive(
  s: GameState,
  service: ServiceId,
  model: string,
) {
  const t = s[service];
  if (!t) throw Error('Die Leistung ist noch nicht eingerichtet.');
  if (s.vehicles[t.locomotiveId].model === model) return;
  if (!locomotiveChangeAllowed(s, service))
    throw Error(
      'Lokwechsel nur zwischen zwei Fahrten außerhalb der Betriebsstelle.',
    );
  const assignment = classAssignment(s, model);
  const loco = serviceLocomotive(s.vehicles, serviceLines[service], assignment);
  const c = s.consists.find((c) => c.id === t.consistId)!;
  delete s.vehicles[t.locomotiveId];
  s.vehicles[loco.id] = loco;
  c.vehicleIds = c.vehicleIds.map((id) =>
    id === t.locomotiveId ? loco.id : id,
  );
  t.locomotiveId = loco.id;
  emit(
    s,
    `${locomotiveClass(model)!.short} übernimmt die ${serviceLines[service].category}-Leistungen.`,
  );
}
