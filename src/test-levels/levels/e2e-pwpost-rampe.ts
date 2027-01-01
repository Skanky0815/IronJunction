import { bayMixed, isMixed } from '../../shared/bay-mixed';
import { cargoReviewCases } from '../cargo-review-cases';
import { boardCraneReview, cargoReviewState } from '../cargo-review-state';
import { LOADING_START } from '../loading-world';
import { cargoWagonClasses } from '../../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import { loadingZone } from '../../simulation/loading-zones';
import { createWorld } from '../../simulation/world';
import { nextEconomyId } from '../../simulation/economy-state';
import {
  createWagonOrder,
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
  if (isMixed(key)) v.number = bayMixed[key].number;
  v.facing = index === 0 ? 1 : -1;
  return { ...v, kind: loadKind(spec) };
}

type RampCargo =
  'Rohmilch' | 'Post' | 'Seefisch' | 'Expressgut' | 'Bier' | 'Stückgut';
const shipments: Record<string, RampCargo> = {
  bayNwl: 'Stückgut',
  bayNmi: 'Stückgut',
  nm: 'Seefisch',
  gk372: 'Rohmilch',
  nm276: 'Rohmilch',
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

function handleFreight(
  s: GameState,
  v: Vehicle,
  key: string,
  loading: boolean,
) {
  const cargo = shipments[key] ?? 'Post';
  const t = shipment(s, cargo);
  if (loading) {
    const demand = s.economy.demands.find((d) => d.id === t.demandId)!;
    demand.kind = 'dispatch';
    t.from = 'goodsShed';
    t.to = 'lindenau';
    t.status = 'open';
    syncCargoVehicle(v, createWagonOrder(s, v, t, 3), s);
  } else loadNeighbourOrder(s, v, t, 3);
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

function milkStores(s: GameState, loading: boolean) {
  const store = {
    commodity: 'Rohmilch' as const,
    capacity: 24,
    initial: 0,
    target: 0,
    minimum: 0,
  };
  s.network.isolatedStores = {
    goodsShed: [
      {
        ...store,
        role: loading ? 'output' : 'input',
        initial: loading ? 12 : 0,
      },
    ],
    lindenau: [
      {
        ...store,
        role: loading ? 'input' : 'output',
        initial: loading ? 0 : 12,
      },
    ],
  };
  fillMilkStores(s);
}
function fillMilkStores(s: GameState) {
  for (const site of s.economy.industries) {
    const extra = s.network.isolatedStores?.[site.id]?.[0];
    if (extra)
      site.stores.push({
        commodity: extra.commodity,
        amount: extra.initial,
        produced: 0,
        consumed: 0,
      });
  }
}
function ramp(keys: [string, string], loading = false) {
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
  if (keys.includes('gk372')) milkStores(s, loading);
  vehicles.forEach((v, i) => handleFreight(s, v, keys[i], loading));
  tickCargo(s, 6);
  updateTransports(s);
  return s;
}

export const pwpostRampState = () => ramp(['pwpost', 'pwpost']);
export const postalRampState = () => ramp(['post', 'post4u']);

const freightLevels = (): TestLevel[] => [
  ...milkLevels(),
  {
    id: 'baywechsel-rampe',
    title: { name: 'Bayern', kind: 'Stückgut entladen' },
    build: () => ramp(['bayNmi', 'bayNwl']),
  },
  {
    id: 'baywechsel-rampe-gegen',
    title: { name: 'Bayern', kind: 'Stückgut entladen · gedreht' },
    build: () => ramp(['bayNwl', 'bayNmi']),
  },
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

const milkLevels = (): TestLevel[] => [
  {
    id: 'baymilch-beladen',
    title: { name: 'Milchrampe', kind: 'Kannen verladen' },
    build: () => ramp(['gk372', 'nm276'], true),
  },
  ...(
    [
      ['gk372', 'nm276'],
      ['nm276', 'gk372'],
    ] as const
  ).map(([a, b], i) => ({
    id: i ? 'baymilch-rampe-gegen' : 'baymilch-rampe',
    title: { name: 'Milchrampe', kind: a },
    build: () => ramp([a, b]),
  })),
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
