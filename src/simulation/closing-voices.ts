import type { GameState, IndustryId } from '../shared/types';
import { speakerLabel } from '../shared/characters';
import type { VoiceLine } from '../shared/voice-lines';
import {
  HOUR,
  industry,
  loadingSiding,
  openAt,
  siteIndustry,
} from './industries';
import type { Hours, IndustryConfig } from './industries';
import { radio } from './radio';
import { vehiclePoses } from './track';

export function closesForDay(hours: Hours, before: number, now: number) {
  if (!openAt(hours, before) || openAt(hours, now)) return false;
  const hour = (((now % 86400) + 86400) % 86400) / HOUR;
  return !hours.some(([from]) => from > hour);
}

export function waitingAtClose(s: GameState, id: IndustryId) {
  const at = new Map(
    vehiclePoses(s).map((p) => [p.id, loadingSiding(p.edgeId, s.network)]),
  );
  const wagons = s.orders
    .filter(
      (o) =>
        (o.phase === 'pending' || o.phase === 'working') &&
        siteIndustry(o.site, s).id === id &&
        at.get(o.vehicleId) === loadingSiding(o.site, s.network),
    )
    .map((o) => o.vehicleId);
  return new Set(wagons).size;
}

function reportClosing(
  s: GameState,
  { id, name, siding, contact: speaker }: IndustryConfig,
) {
  if (!siding || !s.network.edges[siding]) return;
  const count = waitingAtClose(s, id);
  const line: VoiceLine = {
    id: 'closing-time',
    vars: { count: String(count), site: name },
  };
  const rest = count ? ` ${count} Wagen warten bis morgen.` : '';
  radio(
    s,
    {
      role: 'industry',
      from: speakerLabel(speaker, name),
      ...(speaker ? { speaker } : {}),
      targets: [{ kind: 'industry', id }],
      line,
    },
    `${name}: Ladeschluss für heute.${rest}`,
  );
}

export function tickClosingVoices(s: GameState, dt: number) {
  for (const { id } of s.economy.industries) {
    const config = industry(id, s);
    if (
      config.siding &&
      s.network.edges[config.siding] &&
      closesForDay(config.loading, s.time - dt, s.time)
    )
      reportClosing(s, config);
  }
}
