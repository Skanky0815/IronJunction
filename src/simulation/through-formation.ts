import { EXPRESS_GOODS_WAGON } from './express-goods';
import type {
  GameState,
  ThroughServiceId,
  ThroughTraffic,
  Vehicle,
} from '../shared/types';
import {
  DEFAULT_FREIGHT_BRAKES,
  type FreightBrakeRule,
} from './freight-brakes';
import { capable, manBrakes, manBrakesUpTo } from './brake-manning';
import { serviceEntry } from './service-portals';
import { throughDrafts, throughFleet, throughWagonIds } from './through-fleet';
import { serviceLines, serviceLocomotive } from './train-services';
import { classAssignment } from './locomotive-assignment';
import type { Run } from './through-run';
import { goodsCars } from './through-pool';

export { manBrakes };
export type ThroughFormation = { order: string[]; brakemen: string[] };

export function throughBrakeRule(
  s: GameState,
  service: ThroughServiceId = 'goods',
): FreightBrakeRule {
  const rules = (['west', 'east'] as const).map(
    (side) =>
      s.network.lines.find(
        (l) => l.id === serviceEntry(s.network, service, side).lineId,
      )?.freightBraking ?? DEFAULT_FREIGHT_BRAKES,
  );
  return {
    speedKmh: Math.max(...rules.map((r) => r.speedKmh)),
    gradientPermille: Math.max(...rules.map((r) => r.gradientPermille)),
  };
}

export function chooseFormation(
  vehicles: Record<string, Vehicle>,
  locomotiveId: string,
  drafts: string[][],
  rule: FreightBrakeRule,
): ThroughFormation | null {
  for (const order of drafts) {
    const brakemen = manBrakesUpTo(
      [locomotiveId, ...order].map((id) => vehicles[id]),
      rule,
    );
    if (brakemen) return { order, brakemen };
  }
  return null;
}

export const goodsAlternative = {
  id: 'g10-02',
  model: 'Preußische G 10',
  number: 'G 10 · 5402',
};

export function arrivingFormation({ s, service, t }: Run) {
  if (s.district && (service === 'goods' || t.direction === 'eastbound')) {
    const c = s.consists.find((c) => c.id === t.consistId)!;
    return {
      order: c.vehicleIds.slice(1).filter((id) => id !== EXPRESS_GOODS_WAGON),
      brakemen: t.brakemen,
    };
  }
  const current = s.vehicles[t.locomotiveId];
  const line = serviceLines[service];
  if (service === 'special' || (service === 'goods' && t.visit > 0)) {
    const next =
      service === 'goods' && current.model === line.locomotive.model
        ? goodsAlternative
        : line.locomotive;
    if (current.model !== next.model) {
      const assignment = s.vehicles[next.id]
        ? classAssignment(s, next.model)
        : next;
      const loco = serviceLocomotive(s.vehicles, line, assignment);
      delete s.vehicles[current.id];
      s.vehicles[loco.id] = loco;
      t.locomotiveId = loco.id;
    }
  }
  return formThroughTrain(s, service, t);
}

export function formThroughTrain(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
): ThroughFormation {
  const drafts = throughDrafts(service, s.seed, s.time);
  const rule = throughBrakeRule(s, service);
  if (service === 'express' || service === 'rapid')
    return passengerFormation(s, t, drafts[0], rule);
  if (service === 'goods')
    Object.assign(
      s.vehicles,
      throughFleet(
        service,
        goodsCars(s.seed, t.visit + 1, rule, s.vehicles[t.locomotiveId]),
      ),
    );
  return (
    chooseFormation(s.vehicles, t.locomotiveId, drafts, rule) ?? {
      order: throughWagonIds(service),
      brakemen: throughWagonIds(service).filter((id) =>
        capable(s.vehicles[id]),
      ),
    }
  );
}

function passengerFormation(
  s: GameState,
  t: ThroughTraffic,
  order: string[],
  rule: FreightBrakeRule,
): ThroughFormation {
  const vehicles = [t.locomotiveId, ...order].map((id) => s.vehicles[id]);
  return { order, brakemen: manBrakesUpTo(vehicles, rule) ?? [] };
}
