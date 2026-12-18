import { loadingSections } from '../../simulation/loading-zones';
import type { CargoOrder, GameState, ShuntStep } from '../../shared/types';
import type { CargoStep } from '../../shared/shunting-types';
import { ALL_INDUSTRIES, loadingSiding } from '../../simulation/industries';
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
  const site = ALL_INDUSTRIES.find((i) => i.siding === loadingSiding(edgeId));
  if (!site || !state.economy.industries.some((i) => i.id === site.id))
    return null;
  if (cargoStepOn(state, loco, draft, edgeId))
    return `${site.name}: Be- oder Entladen im Rangierauftrag wählen`;
  const wagons = [...plannedWagons(state, loco, draft)].filter(
    (id) => state.vehicles[id]?.kind !== 'locomotive',
  );
  return wagons.length
    ? `${site.name}: kein offener Auftrag der Wagen für diese Anlage`
    : `${site.name}: erst Wagen ankuppeln, dann be- oder entladen`;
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
  return ALL_INDUSTRIES.flatMap((site) => {
    const facility = site.loadingFacility;
    if (
      !site.siding ||
      (facility?.requiresLocomotive && !facility.operations.includes(kind))
    )
      return [];
    const orders = matchingOrders(state, site.siding, kind, ids, used);
    if (!orders.length) return [];
    const sections = loadingSections(site.siding).filter(
      (id) => state.network.edges[id],
    );
    return sections.map((section) => {
      const name = sectionName(site.name, section);
      const step: CargoStep = {
        kind,
        site: section,
        orderIds: orders.map((o) => o.id),
        label: name + ' · ' + orders.length + ' Wagen',
      };
      return { id: section, label: step.label, step };
    });
  });
}

function sectionName(name: string, section: string) {
  if (section === 'coal2') return name + ' · Gleis 2';
  if (section === 'k2' || section === 'k3')
    return 'Kohleverladung · ' + section.toUpperCase();
  if (['k1', 'k1a', 'f1', 'f1a'].includes(section))
    return name + (section.endsWith('a') ? ' Nord' : ' Süd');
  return name;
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
      canWorkOrder(v, o)
    );
  });
}
