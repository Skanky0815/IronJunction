import { ESS, isEsslingen } from '../shared/esslingen';
import { beerNumber } from '../shared/beer-wagon';
import type {
  CargoOrder,
  GameState,
  LoadingSite,
  TransportOrder,
} from '../shared/types';
import { tickCargo } from '../simulation/cargo';
import {
  initialEconomy,
  nextEconomyId,
  storeState,
} from '../simulation/economy-state';
import { updateTransports } from '../simulation/economy-transport';
import {
  createWagonOrder,
  loadNeighbourOrder,
  localSite,
  syncCargoVehicle,
} from '../simulation/economy-wagons';
import { applyCommand, tick } from '../simulation/engine';
import { industry, siteIndustry, storeConfig } from '../simulation/industries';
import { stateLevel, type StationKey } from '../levels/catalog';
import { startStation } from '../simulation/district';
import { loadingZone } from '../simulation/loading-zones';
import {
  PARKED_CARGO_DELAY,
  tickParkedCargo,
} from '../simulation/parked-cargo';
import { quarrySite } from '../simulation/quarry-site';
import { standardVariant } from '../simulation/vehicle-variants';
import { loadKind, wagonVehicle } from '../simulation/wagon-vehicles';
import { createWorld } from '../simulation/world';
import { sampleFleet } from '../test-levels/sample-fleet';
import type { CargoReviewCase, CargoReviewStage } from './cargo-review-cases';
import { parked } from './kit';
import { stateSubset } from './kit-subset';
import { LOADING_START } from './loading-world';

const WAGON = 'ladepruefung-wagen';
const CONSIST = 'ladepruefung';
const facilityTracks: Partial<Record<LoadingSite, string[]>> = {
  coal: ['shed', 'coal'],
  saw: ['saw', 'sawLogs'],
  sawLogs: ['saw', 'sawLogs'],
};

function scene(c: CargoReviewCase, station?: StationKey) {
  const local =
    station ??
    (c.route.some((id) => id.startsWith('kw')) ? 'kleinwalde' : undefined);
  const state = local ? startStation(local, false) : createWorld();
  const site = localSite(...c.route, c.commodity, state);
  const s =
    local === 'kleinwalde' || local === 'westhafen'
      ? state
      : stateSubset(state, facilityTracks[site] ?? [site]);
  s.time = site === 'goodsShed' ? 9 * 3600 : LOADING_START;
  const { sites, partners = [] } = stateLevel(s)!;
  s.economy = initialEconomy(s.time, [...sites, ...partners]);
  s.economy.planAt = s.time + 86400;
  s.consists = [];
  s.orders = [];
  s.transfers.parkedWagons = [];
  s.paused = true;
  return { s, site };
}

function zoneCenter(s: GameState, site: LoadingSite) {
  const zone = loadingZone(s.network, site);
  return (zone.high + zone.low) / 2;
}

function reviewVehicle(c: CargoReviewCase) {
  return wagonVehicle(
    c.wagon,
    {
      id: WAGON,
      number: isEsslingen(c.wagon)
        ? ESS.number
        : c.commodity === 'Bier'
          ? beerNumber(c.brakeCab)
          : c.wagon.mark,
      owner: 'Testebene',
    },
    { ...standardVariant, brakeCab: c.brakeCab },
  );
}

function position(
  s: GameState,
  c: CargoReviewCase,
  site: LoadingSite,
  facing: 1 | -1,
) {
  const v = reviewVehicle(c);
  v.facing = facing;
  v.kind = loadKind(c.wagon);
  const l = site === 'mine' ? sampleFleet()['lok-01'] : null;
  const head = l
    ? quarrySite(s.network).distance + v.length / 2 + l.length - 22
    : zoneCenter(s, site) +
      v.length / 2 -
      (site === 'goodsShed' && c.commodity === 'Bier' ? 14 : 0);
  s.vehicles = l ? { [l.id]: l, [v.id]: v } : { [v.id]: v };
  s.consists.push(
    parked(
      CONSIST,
      l ? [l.id, v.id] : [v.id],
      site,
      head,
      `${siteIndustry(site, s).name} · ${c.commodity}`,
    ),
  );
  return v;
}

function addDemand(
  s: GameState,
  id: string,
  config: {
    local: TransportOrder['from'];
    commodity: TransportOrder['commodity'];
    amount: number;
    incoming: boolean;
  },
) {
  s.economy.demands.push({
    id,
    industryId: config.local,
    commodity: config.commodity,
    kind: config.incoming ? 'receive' : 'dispatch',
    amount: config.amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
}

function prepareTransport(s: GameState, c: CargoReviewCase, site: LoadingSite) {
  const [from, to] = c.route;
  const { commodity } = c;
  const local = siteIndustry(site, s).id;
  const incoming = industry(from, s).external;
  const cargoLimit = storeConfig(local, commodity, s)!.capacity;
  const amount = Math.min(c.capacity, cargoLimit);
  const demandId = nextEconomyId(s, 'D');
  addDemand(s, demandId, { local, commodity, amount, incoming });
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    from,
    to,
    commodity,
    amount,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'open',
    closedAt: null,
  };
  s.economy.transports.push(t);
  storeState(s, local, commodity)!.amount = incoming ? 0 : amount;
  if (incoming) storeState(s, from, commodity)!.amount = amount;
  return t;
}

function parkedWork(s: GameState, o: CargoOrder) {
  o.parkedAt = Math.floor(s.time) - PARKED_CARGO_DELAY;
  s.time += 1;
  tickParkedCargo(s, 1);
}

function quarryWork(s: GameState, done: () => boolean) {
  s.paused = false;
  for (let i = 0; i < 1200 && !done(); i++) tick(s);
  s.paused = true;
  if (!done())
    throw Error(s.events.at(-1)?.message ?? 'Schotterverladung steht.');
}

function finishQuarryReview(s: GameState) {
  const c = s.consists[0];
  quarryWork(s, () => !c.quarry);
  const distance = c.head + 26;
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'mine',
    distance,
  });
  quarryWork(s, () => c.target === null && c.head >= distance - 1e-6);
}

function progress(s: GameState, o: CargoOrder, stage: CargoReviewStage) {
  if (stage === 'start') {
    if (o.site !== 'mine')
      o.parkedAt = Math.floor(s.time) - PARKED_CARGO_DELAY + 5;
    return;
  }
  if (o.site === 'mine') {
    applyCommand(s, { type: 'loadQuarry', consistId: CONSIST });
    quarryWork(s, () => o.phase === 'working');
  } else parkedWork(s, o);
  const elapsed = stage === 'arbeit' ? o.duration / 2 : o.duration;
  s.time += elapsed;
  tickCargo(s, elapsed);
  if (stage === 'fertig' && o.site === 'mine') finishQuarryReview(s);
  const expected = stage === 'arbeit' ? 'working' : 'ready';
  if (o.phase !== expected)
    throw Error(
      `Ladeprüfung ${o.site}: ${expected} erwartet, ${o.phase} erreicht.`,
    );
}

export function cargoReviewState(
  c: CargoReviewCase,
  stage: CargoReviewStage,
  facing: 1 | -1,
  station?: StationKey,
) {
  const { s, site } = scene(c, station);
  const v = position(s, c, site, facing);
  const t = prepareTransport(s, c, site);
  const o = industry(t.from, s).external
    ? loadNeighbourOrder(s, v, t, t.amount)
    : createWagonOrder(s, v, t, t.amount);
  syncCargoVehicle(v, o, s);
  progress(s, o, stage);
  updateTransports(s);
  return s;
}
