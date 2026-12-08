import type { GameState, LoadingSite } from '../shared/types';
import { speakerLabel } from '../shared/characters';
import { voiceText } from '../shared/voice-lines';
import type { VoiceLine } from '../shared/voice-lines';
import { industry, openAt } from './industries';
import { radio } from './radio';
import { vehiclePoses } from './track';

const SAW_TRACKS: LoadingSite[] = ['saw', 'sawLogs'];

const EPSILON = 1e-6;

function parkedHere(s: GameState) {
  const at = new Map(vehiclePoses(s).map((p) => [p.id, p.edgeId]));
  return s.consists
    .filter(
      (c) =>
        !c.offstage &&
        c.vehicleIds.every((id) => s.vehicles[id].kind !== 'locomotive'),
    )
    .flatMap((c) => c.vehicleIds)
    .filter((id) => SAW_TRACKS.includes(at.get(id) as LoadingSite));
}

function waitingWagons(s: GameState) {
  const ids = parkedHere(s);
  const orders = (id: string) =>
    s.orders.filter((o) => o.vehicleId === id && SAW_TRACKS.includes(o.site));
  const loaded = ids.filter((id) =>
    orders(id).some((o) => o.operation === 'load' && o.phase === 'ready'),
  ).length;
  const empty = ids.filter(
    (id) =>
      s.vehicles[id].load <= EPSILON &&
      !orders(id).some((o) => o.phase === 'pending' || o.phase === 'working'),
  ).length;
  return { empty, loaded };
}

function shiftBegins(s: GameState, dt: number) {
  const hours = industry('saw').loading;
  return !openAt(hours, s.time - dt) && openAt(hours, s.time);
}

export function tickShiftVoices(s: GameState, dt: number) {
  if (!s.network.edges.saw || !shiftBegins(s, dt)) return;
  const { empty, loaded } = waitingWagons(s);
  if (!empty && !loaded) return;
  const hour = Math.floor((s.time % 86400) / 3600);
  const line: VoiceLine = {
    id: 'shift-start',
    vars: { empty: String(empty), loaded: String(loaded), hour: String(hour) },
  };
  radio(
    s,
    {
      role: 'industry',
      from: speakerLabel('willi-boettcher', industry('saw').name),
      speaker: 'willi-boettcher',
      targets: [{ kind: 'industry', id: 'saw' }],
      line,
    },
    voiceText(line, undefined, 'standard')!,
  );
}
