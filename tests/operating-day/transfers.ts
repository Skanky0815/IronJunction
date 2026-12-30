import type { GameState } from '../../src/shared/types';
import type { FreightOrigin } from '../../src/simulation/freight-direction';
import { freightNeighbours } from '../../src/simulation/level-freight';
import { formationTracks } from '../../src/simulation/level-shunting';
import {
  collectionReady,
  stockTransferReason,
  transferChoice,
} from '../../src/simulation/neighbour-stock-dispatch';
import { occupancy } from '../../src/simulation/track';
import { stock } from '../../src/simulation/economy-state';
import { ownVehicle } from '../../src/simulation/prices';
import { loadingSources } from '../../src/simulation/wagon-source';
import { finishedGroups } from './groups';
import { shortage } from './need';

const FREE_TRACKS = 2;
const EMPTIES_NEED = 0.5;

type Choice = {
  neighbourId: FreightOrigin;
  wagonIds: string[];
  text: string;
  need: number;
};

function freeTracks(s: GameState) {
  const taken = new Set(occupancy(s).map((p) => p.edgeId));
  return formationTracks(s).filter((id) => !taken.has(id)).length;
}

function pickup(s: GameState): Choice | null {
  if (!finishedGroups(s).length) return null;
  const neighbourId = freightNeighbours(s).find((n) => collectionReady(s, n));
  if (!neighbourId || stockTransferReason(s, neighbourId, [])) return null;
  const text = `Abholung nach ${neighbourId} angefordert`;
  return { neighbourId, wagonIds: [], text, need: Infinity };
}

function emptiesBack(s: GameState, neighbourId: FreightOrigin): Choice[] {
  const wagons = transferChoice(s, neighbourId).filter(
    (w) =>
      w.source === 'stock' &&
      !w.destination &&
      ownVehicle(s.vehicles[w.id]) &&
      loadingSources(s, w.vehicle).some(
        (r) => stock(s, r.from, r.commodity) >= r.amount,
      ),
  );
  if (!wagons.length) return [];
  const text = `Leerwagen zurück aus ${neighbourId}: ${wagons.length}`;
  const wagonIds = wagons.map((w) => w.id);
  return [{ neighbourId, wagonIds, text, need: EMPTIES_NEED }];
}

function deliveries(s: GameState, neighbourId: FreightOrigin): Choice[] {
  const wagons = transferChoice(s, neighbourId).filter((w) => w.destination);
  const loads = new Map<string, typeof wagons>();
  for (const w of wagons) {
    const key = `${w.destination} ${w.vehicle.cargo}`;
    loads.set(key, [...(loads.get(key) ?? []), w]);
  }
  return [...loads].map(([key, group]) => ({
    neighbourId,
    wagonIds: group.map((w) => w.id),
    text: `Übergabe aus ${neighbourId}: ${group.length} Wagen ${key}`,
    need: shortage(s, group[0].destination!, group[0].vehicle.cargo!),
  }));
}

export function chooseTransfer(s: GameState): Choice | null {
  const collection = pickup(s);
  if (collection) return collection;
  if (freeTracks(s) < FREE_TRACKS) return null;
  return (
    freightNeighbours(s)
      .flatMap((n) => [...deliveries(s, n), ...emptiesBack(s, n)])
      .filter((c) => c.need > 0)
      .sort((a, b) => b.need - a.need)
      .find((c) => !stockTransferReason(s, c.neighbourId, c.wagonIds)) ?? null
  );
}
