import type { GameState, ShuntStep } from '../../src/shared/types';
import type { ServiceStep } from '../../src/shared/shunting-types';
import { tablePlan } from '../../src/simulation/level-depot';
import {
  serviceSites,
  serviceStepFor,
} from '../../src/simulation/service-sites';
import { occupancy } from '../../src/simulation/track';
import { wayAround } from './escape';
import { ownConsist, type Player } from './player';
import { useTable } from './table';

const LOW_FUEL = 0.4;
const SLAG_KG = 20;
const SMOKEBOX_KG = 4;

export type Supplies = { fuel: number; water: number };

function wanted(s: GameState, p: Player): ServiceStep['kind'][] {
  const v = s.vehicles[p.locomotiveId];
  return [
    ...((v.slagKg ?? 0) > SLAG_KG ? (['deslag'] as const) : []),
    ...((v.smokeboxKg ?? 0) > SMOKEBOX_KG ? (['smokebox'] as const) : []),
    ...(v.fuel! < p.supplies.fuel * LOW_FUEL ? (['coal'] as const) : []),
    ...(v.water! < p.supplies.water * LOW_FUEL ? (['water'] as const) : []),
  ];
}

const middle = (s: GameState, edgeId: string) => ({
  edgeId,
  distance: s.network.edges[edgeId].geometry.length / 2,
});

export function asDrive(s: GameState, step: ShuntStep): ShuntStep {
  if (!('craneId' in step)) return step;
  const site = serviceSites(s.network, step.kind).find(
    (x) => x.id === step.craneId,
  )!;
  return { kind: 'drive', ...middle(s, site.edgeId), label: step.label };
}

function behindTable(s: GameState, edgeId: string) {
  return (
    !!s.turntable && tablePlan(s.network).bays.some((b) => b.track === edgeId)
  );
}

function directSteps(s: GameState, p: Player): ShuntStep[] | null {
  const c = ownConsist(s, p);
  const taken = new Set(
    occupancy(s)
      .filter((x) => x.consistId !== c.id)
      .map((x) => x.edgeId),
  );
  for (const kind of wanted(s, p))
    for (const site of serviceSites(s.network, kind)) {
      if (taken.has(site.edgeId) || behindTable(s, site.edgeId)) continue;
      const way = wayAround(s, c, middle(s, site.edgeId), site.label);
      const step = serviceStepFor(s.network, kind, site.id);
      if (way && step) return [...way.slice(0, -1), step];
    }
  return null;
}

export function serviceSteps(s: GameState, p: Player) {
  if (ownConsist(s, p).vehicleIds.length > 1) return null;
  const sites = wanted(s, p).flatMap((kind) =>
    serviceSites(s.network, kind)
      .filter((site) => behindTable(s, site.edgeId))
      .map((site) => ({
        edgeId: site.edgeId,
        step: serviceStepFor(s.network, kind, site.id)!,
      })),
  );
  const edgeId = sites[0]?.edgeId ?? null;
  const steps = sites.filter((x) => x.edgeId === edgeId).map((x) => x.step);
  return useTable(s, p, steps, edgeId) ?? directSteps(s, p);
}
