import { regionalNumber } from '../shared/t3-regional';
import { oldenburgNumber } from '../shared/oldenburg-numbers';
import { XVIIIH, xviiihNumber } from '../shared/xviiih-geometry';
import { cityNumber } from '../shared/t11-geometry';
import { VIB, vibNumber } from '../shared/vib-geometry';
import { WT5, wt5Number } from '../shared/wt5-geometry';
import type { GameState, ServiceId } from '../shared/types';
import { emit } from './engine-events';
import { locomotiveClass } from './locomotive-classes';
import {
  lineFor,
  serviceEngine,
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
      return {
        id,
        model,
        number:
          model === XVIIIH.model
            ? xviiihNumber(n, 'service')
            : (regionalNumber(c.key, n, 'service') ??
              oldenburgNumber(c.key, n, 'service') ??
              cityNumber(c.key, n, 'service') ??
              (model === VIB.model
                ? vibNumber(n, 'service')
                : model === WT5.model
                  ? wt5Number(n, 'service')
                  : `${prefix} · ${Number(serial) + n - 1}`)),
      };
  }
}

export function locomotiveChangeAllowed(s: GameState, service: ServiceId) {
  const t = s[service]!;
  const c = s.consists.find((c) => c.id === t.consistId);
  if (!c?.offstage || s.linked?.plans?.[c.id]) return false;
  return service === 'freight'
    ? ['scheduled', 'waiting', 'complete'].includes(t.phase)
    : t.phase === 'scheduled';
}

export function assignLocomotive(
  s: GameState,
  service: ServiceId,
  model: string,
) {
  const t = s[service];
  if (!t) throw Error('Die Leistung ist noch nicht eingerichtet.');
  if (s.vehicles[t.locomotiveId]?.model === model) return;
  if (!locomotiveChangeAllowed(s, service))
    throw Error(
      'Lokwechsel nur zwischen zwei Fahrten außerhalb der Betriebsstelle.',
    );
  const assignment = classAssignment(s, model);
  const loco = serviceEngine(s, lineFor(s, service), assignment);
  const c = s.consists.find((c) => c.id === t.consistId)!;
  delete s.vehicles[t.locomotiveId];
  s.vehicles[loco.id] = loco;
  c.vehicleIds = c.vehicleIds.map((id) =>
    id === t.locomotiveId ? loco.id : id,
  );
  t.locomotiveId = loco.id;
  emit(
    s,
    `${locomotiveClass(model)!.short} übernimmt die ${lineFor(s, service).category}-Leistungen.`,
  );
}
