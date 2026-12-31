import { cargoReviewCases } from '../cargo-review-cases';
import { boardCraneReview, cargoReviewState } from '../cargo-review-state';
import { LOADING_START } from '../loading-world';
import { cargoWagonClasses } from '../../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import { loadingZone } from '../../simulation/loading-zones';
import { createWorld } from '../../simulation/world';
import { nextEconomyId } from '../../simulation/economy-state';
import {
  loadNeighbourOrder,
  syncCargoVehicle,
} from '../../simulation/economy-wagons';
import { updateTransports } from '../../simulation/economy-transport';
import { startCargo, tickCargo } from '../../simulation/cargo';
import type { GameState, TransportOrder, Vehicle } from '../../shared/types';
import { levelNetwork, levelState, parked, straight } from '../kit';
import type { TestLevel } from '../kit';

function rampVehicle(key: string, index: number) {
  const spec = cargoWagonClasses.find((c) => c.key === key)!;
  const v = wagonVehicle(spec, {
    id: `rampe-${key}-${index + 1}`,
    number: `${spec.mark} · ${index + 1}`,
    owner: 'Testebene',
  });
  v.facing = index === 0 ? 1 : -1;
  return { ...v, kind: loadKind(spec) };
}

type RampCargo = 'Post' | 'Seefisch' | 'Expressgut' | 'Bier' | 'Stückgut';
const shipments: Record<string, RampCargo> = {
  nm: 'Seefisch',
  fischwagen: 'Seefisch',
  iic13: 'Expressgut',
  bierwagen: 'Bier',
  gml: 'Stückgut',
};

function shipment(s: GameState, commodity: RampCargo): TransportOrder {
  const demandId = nextEconomyId(s, 'D');
  s.economy.demands.push({
    id: demandId,
    industryId: 'goodsShed',
    commodity,
    kind: 'receive',
    amount: 3,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    from: ['Seefisch', 'Bier'].includes(commodity) ? 'westhafen' : 'lindenau',
    to: 'goodsShed',
    commodity,
    amount: 3,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'inTransit',
    closedAt: null,
  };
  s.economy.transports.push(t);
  return t;
}

function unload(s: GameState, v: Vehicle, key: string) {
  const cargo = shipments[key] ?? 'Post';
  syncCargoVehicle(v, loadNeighbourOrder(s, v, shipment(s, cargo), 3), s);
  startCargo(
    s,
    s.consists.find((x) => x.id === v.id)!,
  );
}

function rampNetwork() {
  return levelNetwork({ a: { x: 1490, y: 180 }, b: { x: 1640, y: 180 } }, [
    {
      id: 'goodsShed',
      name: 'Güterschuppen · Rampe',
      from: 'a',
      to: 'b',
      segments: straight({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
    },
  ]);
}

function ramp(keys: [string, string]) {
  const network = rampNetwork();
  const vehicles = keys.map(rampVehicle);
  network.isolatedLoadingLevel = 'falkenried';
  const high = loadingZone(network, 'goodsShed').high;
  const consists = vehicles.map((v, i) =>
    parked(
      v.id,
      [v.id],
      'goodsShed',
      high - 0.3 - i * (vehicles[0].length + 0.45),
      'Rampe',
    ),
  );
  const s = levelState(network, vehicles, consists);
  s.time = LOADING_START;
  s.economy = createWorld().economy;
  s.orders = [];
  vehicles.forEach((v, i) => unload(s, v, keys[i]));
  tickCargo(s, 6);
  updateTransports(s);
  return s;
}

export const pwpostRampState = () => ramp(['pwpost', 'pwpost']);
export const postalRampState = () => ramp(['post', 'post4u']);

const freightLevels = (): TestLevel[] => [
  {
    id: 'fass-und-kiste',
    title: { name: 'Testebene', kind: 'Bierfässer und Stückgut entladen' },
    build: () => ramp(['gml', 'bierwagen']),
  },
  {
    id: 'fass-beladen',
    title: { name: 'Testebene', kind: 'Kleinwalde · Bier verladen' },
    build: () => atRamp('bierwagen-haus-bier-kwRamp-lindenau'),
  },
  {
    id: 'saecke-beladen',
    title: { name: 'Testebene', kind: 'Kleinwalde · Getreide verladen' },
    build: () => atRamp('gmlcab-getreidesäcke-kwRamp-lindenau'),
  },
];

export const levels = (): TestLevel[] => [
  ...freightLevels(),
  brickLevel,
  ...timberLevels(),
  {
    id: 'molkerei',
    title: { name: 'Grafikprobe', kind: 'Milchkannen und Flaschenkästen' },
    build: () => ramp(['nm', 'nm']),
  },
  {
    id: 'kaese',
    title: { name: 'Grafikprobe', kind: 'Käselaibe und Milchkannen' },
    build: () => ramp(['nm', 'nm']),
  },
  {
    id: 'fisch-beladen',
    title: { name: 'Testebene', kind: 'Fischschuppen K1 · Körbe verladen' },
    build: fishLoading,
  },
  {
    id: 'ladeuebergabe',
    title: { name: 'Testebene', kind: 'Seefisch und Expressgut am Ladekarren' },
    build: () => ramp(['fischwagen', 'iic13']),
  },
  {
    id: 'e2e-post-rampe',
    title: { name: 'Testebene', kind: 'Post und Post4ü entladen an der Rampe' },
    build: postalRampState,
  },
];

export const level: TestLevel = {
  id: 'e2e-pwpost-rampe',
  title: {
    name: 'Testebene',
    kind: 'PwPost entlädt an der Rampe · beide Orientierungen',
  },
  build: pwpostRampState,
};

function atRamp(key: string) {
  const sample = cargoReviewCases().find((c) => c.key === key)!;
  const s = cargoReviewState(sample, 'arbeit', 1);
  s.paused = false;
  return s;
}

function fishLoading() {
  const sample = cargoReviewCases().find((c) => c.wagon.key === 'fischwagen')!;
  const s = cargoReviewState(
    { ...sample, route: ['k1', 'g4'] },
    'arbeit',
    1,
    'westhafen',
  );
  s.paused = false;
  return s;
}

function timberLevels(): TestLevel[] {
  return [
    {
      id: 'holzplatz-beladen',
      title: { name: 'Kleinwalde', kind: 'Rundholz aufladen' },
      build: () => atRamp('smlpr-rundholz-kwLogs-lindenau'),
    },
    {
      id: 'stamm-entladen',
      title: { name: 'Sägewerk', kind: 'Rundholz abladen' },
      build: () => atRamp('smlpr-rundholz-lindenau-saw'),
    },
    {
      id: 'bretter-beladen',
      title: { name: 'Sägewerk', kind: 'Schnittholz verladen' },
      build: () =>
        boardCraneReview(
          cargoReviewCases().find(
            (c) => c.key === 'smlpr-schnittholz-saw-westhafen',
          )!,
          cargoReviewCases().find(
            (c) => c.wagon.key === 'g' && c.commodity === 'Stückgut',
          )!,
        ),
    },
  ];
}

const brickLevel: TestLevel = {
  id: 'ziegel-entladen',
  title: { name: 'Falkenried', kind: 'Ziegel an der Freiladerampe' },
  build: () => atRamp('omk-ziegel-lindenau-freeRamp'),
};
