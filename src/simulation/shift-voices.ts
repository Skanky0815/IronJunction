import { stateLevel } from '../levels/catalog';
import type { GameState, LoadingSite } from '../shared/types';
import { speakerLabel } from '../shared/characters';
import { voiceText } from '../shared/voice-lines';
import type { VoiceLine } from '../shared/voice-lines';
import { type IndustryConfig, loadingSiding, openAt } from './industries';
import { radio } from './radio';
import { vehiclePoses } from './track';

const EPSILON = 1e-6;

function parkedHere(s: GameState, tracks: Set<string>) {
  const at = new Map(
    vehiclePoses(s).map((p) => [p.id, loadingSiding(p.edgeId, s.network)]),
  );
  return s.consists
    .filter(
      (c) =>
        !c.offstage &&
        c.vehicleIds.every((id) => s.vehicles[id].kind !== 'locomotive'),
    )
    .flatMap((c) => c.vehicleIds)
    .filter((id) => tracks.has(at.get(id) ?? ''));
}

function waitingWagons(s: GameState, tracks: Set<string>) {
  const ids = parkedHere(s, tracks);
  const orders = (id: string) =>
    s.orders.filter(
      (o) => o.vehicleId === id && tracks.has(loadingSiding(o.site, s.network)),
    );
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

export function tickShiftVoices(s: GameState, dt: number) {
  for (const config of stateLevel(s)?.sites ?? []) {
    if (
      !config.reportShiftStart ||
      !config.siding ||
      !s.network.edges[config.siding]
    )
      continue;
    if (!openAt(config.loading, s.time - dt) && openAt(config.loading, s.time))
      reportShift(s, config, config.siding);
  }
}
function shiftTracks(s: GameState, config: IndustryConfig, site: LoadingSite) {
  return new Set(
    [site, ...Object.keys(config.tracks ?? {})].map((id) =>
      loadingSiding(id, s.network),
    ),
  );
}
function reportShift(s: GameState, config: IndustryConfig, site: LoadingSite) {
  const tracks = shiftTracks(s, config, site);
  const speaker = config.contact;
  const { empty, loaded } = waitingWagons(s, tracks);
  if (!empty && !loaded) return;
  const hour = Math.floor((s.time % 86400) / 3600);
  const line: VoiceLine = {
    id: 'shift-start',
    vars: {
      site: config.name,
      empty: String(empty),
      loaded: String(loaded),
      hour: String(hour),
    },
  };
  radio(
    s,
    {
      role: 'industry',
      from: speakerLabel(speaker, config.name),
      ...(speaker ? { speaker } : {}),
      targets: [{ kind: 'industry', id: config.id }],
      line,
    },
    voiceText(line, undefined, 'standard')!,
  );
}
