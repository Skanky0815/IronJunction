import type { GameState } from '../shared/types';
import { loadingWorld } from '../test-levels/loading-world';
import { wagonClasses } from '../simulation/wagon-classes';
import { applyCommand } from '../simulation/engine';
import { book } from '../simulation/ledger';
import { deliverPurchases } from '../simulation/procurement';
import { platformStop } from '../simulation/station-stops';
import { validateSave } from '../persistence/save';
import { FREIGHT_BAGGAGE } from '../simulation/freight-fleet';
export function ccGameSetup(curve = false, keys?: string[]) {
  const s = loadingWorld();
  const ids = comparisonWagons(s, curve, keys);
  const train = previewTrain(s, ids, curve);
  train.path = curve
    ? [
        { edgeId: 'de', direction: 1 },
        { edgeId: 'sawLead', direction: 1 },
      ]
    : [{ edgeId: 'g0', direction: 1 }];
  train.head = curve
    ? s.network.edges.de.geometry.length + 120
    : platformStop(s.network, 1).distance - 10;
  train.status = 'CC, ABC4 und AB4 · Wagenvergleich';
  if (curve)
    s.network.switches.find((sw) => sw.nodeId === 'e')!.active = 'sawLead';
  applyCommand(s, { type: 'movementMode', consistId: train.id, mode: 'train' });
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}

function comparisonWagons(s: GameState, curve: boolean, requested?: string[]) {
  book(s, 'Zugleistung', 250000, 'Guthaben für lokale Grafikprobe');
  const keys =
    requested ??
    (curve
      ? ['pw3', 'cc', 'abc4', 'ab4', 'cc']
      : ['cc', 'abc4', 'ab4', 'b3', 'c3', 'd3', 'pw3', 'pw']);
  for (const key of keys)
    applyCommand(s, {
      type: 'buyVehicle',
      model: wagonClasses.find((c) => c.key === key)!.model,
    });
  applyCommand(s, { type: 'requestFreight' });
  s.freight!.incomingIds.push(...deliverPurchases(s, s.freight!.visit, 0, 200));
  const ids = s.purchases.map((p) => p.id);
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  ids.forEach((id, i) => {
    s.vehicles[id].facing = i % 2 ? -1 : 1;
  });
  return ids;
}

function previewTrain(s: GameState, ids: string[], curve: boolean) {
  const train = s.consists.find((c) => c.id === (curve ? 'uebergabe' : 'c1'))!;
  if (curve) {
    s.consists.push({
      ...train,
      id: 'cc-vergleich-reserve',
      vehicleIds: train.vehicleIds.filter(
        (id) => id !== s.freight!.locomotiveId && id !== FREIGHT_BAGGAGE,
      ),
      path: [{ edgeId: 'g4', direction: 1 }],
      head: 300,
      offstage: undefined,
    });
    train.vehicleIds = [s.freight!.locomotiveId, FREIGHT_BAGGAGE, ...ids];
    delete train.offstage;
    s.vehicles[ids[0]].facing = -1;
  } else train.vehicleIds = ['lok-01', ...ids];
  return train;
}
