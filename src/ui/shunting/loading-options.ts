import { boardCraneOrder } from '../../simulation/point-loading';
import { loadingSites, supportsStep } from '../../simulation/station-loading';
import { sectionName, loadingSection } from '../../simulation/loading-siding';
import { loadingSections } from '../../simulation/loading-zones';
import type { CargoOrder, GameState, ShuntStep } from '../../shared/types';
import type { CargoStep } from '../../shared/shunting-types';
import { siteLabel, loadingSiding } from '../../simulation/industries';
import { canWorkOrder } from '../../simulation/economy-wagons';

function plannedWagons(state: GameState, loco: string, draft: ShuntStep[]) {
  const own = state.consists.find((c) => c.vehicleIds.includes(loco));
  const ids = new Set(own?.vehicleIds ?? []);
  for (const step of draft) {
    if (step.kind === 'couple') for (const id of step.wagonIds) ids.add(id);
    if (step.kind === 'detach') for (const id of step.wagonIds) ids.delete(id);
  }
  return ids;
}

export function cargoStepOn(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  edgeId: string,
) {
  for (const kind of ['unload', 'load'] as const) {
    const option = loadingOptions(state, loco, draft, kind).find(
      (o) => o.id === edgeId,
    );
    if (option) return option.step;
  }
  return null;
}

export function cargoHint(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  edgeId: string,
) {
  const site = loadingSites(state).find(
    (id) => id === loadingSiding(edgeId, state.network),
  );
  if (!site) return null;
  if (cargoStepOn(state, loco, draft, edgeId))
    return `${siteLabel(site, state)}: Be- oder Entladen im Rangierauftrag wählen`;
  const wagons = [...plannedWagons(state, loco, draft)].filter(
    (id) => state.vehicles[id]?.kind !== 'locomotive',
  );
  return wagons.length
    ? `${siteLabel(site, state)}: kein offener Auftrag der Wagen für diese Anlage`
    : `${siteLabel(site, state)}: erst Wagen ankuppeln, dann be- oder entladen`;
}

export function loadingOptions(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  kind: CargoStep['kind'],
) {
  const ids = plannedWagons(state, loco, draft);
  const used = new Set(
    draft.flatMap((step) => ('orderIds' in step ? step.orderIds : [])),
  );
  return loadingSites(state).flatMap((site) => {
    const matches = matchingOrders(state, site, kind, ids, used);
    const crane = matches.filter((o) => boardCraneOrder(state, o));
    const orders = crane.length ? crane : matches;
    if (!orders.length) return [];
    return loadingSections(site, state.network)
      .filter((section) => supportsStep(state, { site: section, kind }))
      .map((section) =>
        loadingOption(state, siteLabel(site, state), section, kind, orders),
      );
  });
}
function loadingOption(
  state: GameState,
  siteName: string,
  section: CargoStep['site'],
  kind: CargoStep['kind'],
  orders: CargoOrder[],
) {
  const config = loadingSection(section, state.network);
  const name = config?.boardCrane
    ? orders[0].commodity === 'Schnittholz'
      ? config.boardCrane.plate
      : config.plate
    : sectionName(siteName, section, state.network);
  const step: CargoStep = {
    kind,
    site: section,
    orderIds: orders.map((o) => o.id),
    label: name + ' · ' + orders.length + ' Wagen',
  };
  return { id: section, label: step.label, step };
}
function matchingOrders(
  state: GameState,
  site: string,
  operation: CargoOrder['operation'],
  ids: Set<string>,
  used: Set<string>,
) {
  return state.orders.filter((o) => {
    const v = state.vehicles[o.vehicleId];
    return (
      o.site === site &&
      o.operation === operation &&
      o.phase === 'pending' &&
      ids.has(o.vehicleId) &&
      !used.has(o.id) &&
      v &&
      canWorkOrder(v, o, state)
    );
  });
}
