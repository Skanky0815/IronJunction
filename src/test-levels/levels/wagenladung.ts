import { scene } from './wue08';
import { commodityName } from '../../shared/commodity-name';
import { cargoWagonClasses } from '../../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';

function track() {
  const start = { x: 0, y: 0 };
  const end = { x: 60, y: 0 };
  return levelNetwork({ start, end }, [
    {
      id: 'gleis',
      name: 'Testgleis',
      from: 'start',
      to: 'end',
      segments: straight(start, end),
    },
  ]);
}

export function resolveLevel(id: string): TestLevel | undefined {
  const [base, key, commodity, ...rest] = id.split(':');
  if (base !== 'wagenladung' || rest.length) return;
  const wagon = cargoWagonClasses.find((c) => c.key === key);
  const spec = wagon?.goods?.find((g) => g.commodity === commodity);
  if (!wagon || !spec) return;
  const label = wagon.mark + ' · ' + commodityName(spec.commodity);
  return {
    id,
    title: { name: 'Wagenladung', kind: label },
    build() {
      const vehicle = wagonVehicle(wagon, {
        id: 'ladung',
        number: wagon.mark,
        owner: 'Testebene',
      });
      vehicle.kind = loadKind(wagon);
      vehicle.cargo = spec.commodity;
      vehicle.load = Math.min(vehicle.capacity, spec.amount);
      const train = parked(
        'wagen',
        [vehicle.id],
        'gleis',
        30 + vehicle.length / 2,
        label,
      );
      return { ...levelState(track(), [vehicle], [train]), paused: true };
    },
  };
}

const samples = {
  schuettgut: [
    ['omk', 'Ton'],
    ['omk', 'Rübenschnitzel'],
    ['omk', 'Eisenerz'],
    ['omk', 'Kalkstein'],
    ['omk', 'Zuckerrüben'],
  ],
  ziegelei: [
    ['omk', 'Ton'],
    ['omk', 'Ziegel'],
    ['omk', 'Dachpfannen'],
    ['ommk', 'Ton'],
  ],
  kalk: [
    ['omk', 'Rübenschnitzel'],
    ['ommk', 'Rübenschnitzel'],
    ['kr', 'Gebrannter Kalk'],
    ['otmmk', 'Rübenschnitzel'],
  ],
  stahl: [
    ['sml', 'Schienen'],
    ['ssml', 'Stahlprofile'],
    ['smlru', 'Stahlprofile'],
  ],
  maschinen: [
    ['sml', 'Maschinen'],
    ['smlprcab', 'Maschinen'],
    ['ssml', 'Maschinen'],
  ],
  fahrzeuge: [
    ['smlpr', 'Größere Fahrzeuge'],
    ['smlru', 'Größere Fahrzeuge'],
    ['ssml', 'Größere Fahrzeuge'],
  ],
  vieh: [
    ['v', 'Vieh'],
    ['vcab', 'Vieh'],
    ['pfw', 'Pferde'],
    ['pfw', 'Leer'],
  ],
  kuehlung: [
    ['nm', 'Fleisch'],
    ['nm', 'Rohmilch'],
    ['nm', 'Trinkmilch'],
    ['nm', 'Käse'],
  ],
  umschlag: [
    ['kessel', 'Petroleum'],
    ['kessel', 'Teer'],
    ['fischwagen', 'Seefisch'],
    ['fischwagen', 'Leer'],
  ],

  sackgut: [
    ['g', 'Malz'],
    ['gmlcab', 'Mehl'],
    ['gml', 'Zucker'],
    ['iic13', 'Salz'],
  ],
  packgut: [
    ['gml', 'Leere Fässer'],
    ['gmlcab', 'Leere Stückgutkisten'],
    ['g', 'Weißblech'],
    ['iic13', 'Konserven'],
  ],
  express: [
    ['gwl', 'Expressgut'],
    ['iic13', 'Expressgut'],
    ['g', 'Stückgut'],
    ['g', 'Leer'],
  ],
};
export function levels(): TestLevel[] {
  return Object.entries(samples).map(([name, items]) => ({
    id: 'wagenladung:' + name,
    title: {
      name: 'Wagenladung',
      kind: items.map(([, cargo]) => cargo).join(' · '),
    },
    build: () => scene(items.map(sampleVehicle), name, 'ladung'),
  }));
}

function sampleVehicle([key, cargo]: string[], i: number) {
  const c = cargoWagonClasses.find((w) => w.key === key)!;
  const v = wagonVehicle(
    c,
    {
      id: key + i,
      number: c.mark + ' ' + (100 + i),
      owner: 'Ladeprobe',
    },
    {
      brakeCab:
        c.cab === 'always' ||
        (c.cab === 'optional' && (key === 'g' ? i === 2 : i % 2 === 1)),
      livery: 'standard',
      weathering: 0,
    },
  );
  v.kind = loadKind(c);
  v.facing = i % 2 ? -1 : 1;
  v.cargo = cargo;
  v.load =
    cargo === 'Leer' ? 0 : c.goods!.find((g) => g.commodity === cargo)!.amount;
  return v;
}
