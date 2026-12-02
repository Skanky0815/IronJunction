import type { Vehicle } from '../shared/types';
import type { TrainCategory } from './train-categories';

export type LocomotiveClass = {
  key: string;
  model: string;
  short: string;
  name: string;
  number: string;
  tender: boolean;
  categories: TrainCategory[];
  length: number;
  weight: number;
  power: number;
  tractiveEffort: number;
  maxSpeed: number;
  fuel: number;
  water: number;
  axles: string;
  since: number;
  info: string;
};

type Identity = Pick<
  LocomotiveClass,
  'key' | 'model' | 'short' | 'name' | 'number' | 'tender'
>;
type Data = Omit<LocomotiveClass, keyof Identity>;

function steam(identity: Identity, data: Data): LocomotiveClass {
  return { ...identity, ...data };
}

const tank = (short: string, key: string, number: string): Identity => ({
  key,
  model: `Preußische ${short}`,
  short,
  name: `Tenderlok ${short}`,
  number: `K.P.E.V. ${short} · ${number}`,
  tender: false,
});

const tender = (short: string, key: string, number: string): Identity => ({
  ...tank(short, key, number),
  name: `Schlepptenderlok ${short}`,
  tender: true,
});

export const locomotiveClasses: LocomotiveClass[] = [
  steam(tank('T 3', 't3', '6101'), {
    categories: ['Lz'],
    length: 8.591,
    weight: 32,
    power: 213,
    tractiveEffort: 70,
    maxSpeed: 40,
    fuel: 1000,
    water: 4000,
    axles: 'C n2t',
    since: 1881,
    info: 'Dreiachsige Tenderlok für den Verschub und leichte Nebenbahnen. In Falkenried die Rangierlok, die Wagen zustellt, abholt und an die Ladestellen bringt.',
  }),
  steam(tank('T 9.3', 't93', '7201'), {
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    length: 10.7,
    weight: 56.9,
    power: 323,
    tractiveEffort: 95,
    maxSpeed: 65,
    fuel: 2000,
    water: 6000,
    axles: "1'C n2t",
    since: 1901,
    info: 'Kräftige Tenderlok für Personen- und Güterzüge auf Nebenbahnen. Mit vorderer Laufachse fährt sie in beiden Richtungen gleich gut und braucht keine Drehscheibe.',
  }),
  steam(tank('T 11', 't11', '7510'), {
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    length: 11.19,
    weight: 62.3,
    power: 382,
    tractiveEffort: 110,
    maxSpeed: 80,
    fuel: 2500,
    water: 7400,
    axles: "1'C n2t",
    since: 1903,
    info: 'Tenderlok für den Personenverkehr, ursprünglich für die Berliner Stadtbahn gebaut. Schnell beschleunigend und für Wendezüge ohne Drehen geeignet.',
  }),
  steam(tender('G 7.1', 'g71', '4419'), {
    categories: ['Ng', 'Üb', 'Lz'],
    length: 16.61,
    weight: 91,
    power: 485,
    tractiveEffort: 140,
    maxSpeed: 45,
    fuel: 5000,
    water: 12000,
    axles: 'D n2',
    since: 1893,
    info: 'Vierfach gekuppelte Güterzuglok mit Schlepptender. Um 1920 vor allem im Nahgüterzug- und Übergabedienst eingesetzt.',
  }),
  steam(tender('G 8.1', 'g8', '5159'), {
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
    length: 18.29,
    weight: 115.4,
    power: 927,
    tractiveEffort: 183,
    maxSpeed: 55,
    fuel: 7000,
    water: 16500,
    axles: 'D h2',
    since: 1913,
    info: 'Heißdampf-Güterzuglok für schwere Züge. Zuverlässig und zugkräftig, später auch im schweren Rangierdienst.',
  }),
  steam(tender('G 10', 'g10', '5401'), {
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
    length: 18.91,
    weight: 122.1,
    power: 809,
    tractiveEffort: 190,
    maxSpeed: 60,
    fuel: 7000,
    water: 16500,
    axles: 'E h2',
    since: 1910,
    info: 'Fünffach gekuppelte Güterzuglok mit geringer Achslast. Auf Hauptbahnen vor schweren Güterzügen, vereinzelt auch vor Personenzügen.',
  }),
  steam(tender('P 8', 'p8', '2401'), {
    categories: ['D', 'E', 'P', 'Eg', 'Lz'],
    length: 18.59,
    weight: 129.7,
    power: 868,
    tractiveEffort: 120,
    maxSpeed: 100,
    fuel: 7000,
    water: 21500,
    axles: "2'C h2",
    since: 1906,
    info: 'Vielseitige Personenzuglok, eine der meistgebauten deutschen Dampflokomotiven. Zieht Personen- und Eilzüge; rückwärts nur langsam.',
  }),
];

export function locomotiveClass(model: string) {
  return locomotiveClasses.find((c) => c.model === model) ?? null;
}

export function locomotiveShort(vehicle: Pick<Vehicle, 'model'>) {
  return locomotiveClass(vehicle.model)?.short ?? vehicle.model;
}

export function locomotiveAllowed(
  vehicle: Pick<Vehicle, 'kind' | 'model'> | undefined,
  category: TrainCategory,
) {
  return (
    vehicle?.kind === 'locomotive' &&
    !!locomotiveClass(vehicle.model)?.categories.includes(category)
  );
}

export function replenish(vehicle: Vehicle) {
  const c = locomotiveClass(vehicle.model);
  if (!c) return;
  vehicle.fuel = c.fuel;
  vehicle.water = c.water;
}

export function classesFor(category: TrainCategory) {
  return locomotiveClasses.filter((c) => c.categories.includes(category));
}

export type LocomotiveGroup = 'G' | 'P' | 'T';

export function locomotiveGroup(c: LocomotiveClass): LocomotiveGroup {
  return c.short.charAt(0) as LocomotiveGroup;
}
