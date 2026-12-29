import type { Commodity } from '../../shared/types';
import { rounded, type Site } from './model';
import { NEED_IDS, type Need } from '../../shared/needs';
import { stationId, type State, type Town, type Works } from './states';
import { port, ports, type Amounts } from './templates';
import { TOWNS, type TownSize } from '../../shared/towns';
import { isCommodity } from './goods';

type Basket = Partial<Record<Commodity, number>>;
type Placed = [station: string, works: Works];

export const BASKETS: Record<Need, Basket> = {
  Lebensmittel: {
    Kartoffeln: 0.35,
    Mehl: 0.24,
    Bier: 0.1,
    Fleisch: 0.09,
    Trinkmilch: 0.08,
    Seefisch: 0.05,
    Zucker: 0.04,
    Salz: 0.03,
    Konserven: 0.02,
  },
  Brennstoff: { Kohle: 1 },
  Baustoffe: {
    Ziegel: 0.36,
    Schnittholz: 0.24,
    Schotter: 0.16,
    'Gebrannter Kalk': 0.15,
    Dachpfannen: 0.09,
  },
  Konsumgüter: { Stückgut: 1 },
};
const BALLAST = 20;

export function stateNeed({ towns }: State, need: Need) {
  return towns.reduce((sum, [, size]) => sum + TOWNS[size].needs[need], 0);
}

function shared(
  towns: Town[],
  name: string,
  inputs: Amounts,
  outputs: Amounts,
): Placed[] {
  const part = (amounts: Amounts, index: number) =>
    Object.fromEntries(
      Object.entries(amounts).map(([good, total]) => {
        const each = rounded(total / towns.length);
        const last = index === towns.length - 1;
        return [good, last ? rounded(total - each * index) : each];
      }),
    );
  return towns.map(([town], i) => [
    town,
    [name, part(inputs, i), part(outputs, i)],
  ]);
}

function townsBy(state: State) {
  const of = (...sizes: TownSize[]) =>
    state.towns.filter(([, size]) => sizes.includes(size));
  const or = (towns: Town[]) => (towns.length ? towns : [state.towns[0]]);
  return {
    centres: of('grossstadt', 'provinz', 'kreisstadt'),
    cities: of('grossstadt', 'provinz'),
    small: or(of('stadt')),
    villages: or(of('dorf')),
    capital: [state.towns[0]],
  };
}

function foodWorks(state: State): Placed[] {
  const { centres, villages, capital } = townsBy(state);
  const total = stateNeed(state, 'Lebensmittel');
  const food = (good: Commodity) =>
    rounded(total * (BASKETS.Lebensmittel[good] ?? 0));
  const [flour, meat] = [food('Mehl'), food('Fleisch')];
  const grain = { Getreidesäcke: rounded((flour * 4) / 3) };
  const cattle = { Vieh: rounded((meat * 5) / 3) };
  const farm = {
    Kartoffeln: food('Kartoffeln'),
    Trinkmilch: food('Trinkmilch'),
  };
  return [
    ...shared(centres, 'Mühle', grain, { Mehl: flour }),
    ...shared(capital, 'Schlachthof', cattle, { Fleisch: meat }),
    ...shared(villages.slice(0, 4), 'Höfe und Molkerei', {}, farm),
  ];
}

function buildingWorks(state: State): Placed[] {
  const { small, villages } = townsBy(state);
  const total = stateNeed(state, 'Baustoffe');
  const build = (good: Commodity) =>
    rounded(total * (BASKETS.Baustoffe[good] ?? 0));
  const bricks = { Ziegel: build('Ziegel'), Dachpfannen: build('Dachpfannen') };
  const kiln = { Kohle: rounded((bricks.Ziegel + bricks.Dachpfannen) / 5) };
  const gravel = { Schotter: rounded(build('Schotter') + BALLAST) };
  return [
    ...shared(small.slice(-1), 'Ziegelei', kiln, bricks),
    ...shared(villages.slice(-1), 'Schotterwerk', {}, gravel),
  ];
}

function publicWorks(state: State): Placed[] {
  const { centres, cities, capital } = townsBy(state);
  const crafts = { Stückgut: rounded(stateNeed(state, 'Konsumgüter') / 2) };
  const gas = cities.map(([town, size]): Placed => {
    const coal = size === 'grossstadt' ? 150 : 75;
    return [town, ['Gaswerk', { Kohle: coal }, {}]];
  });
  const track = { Schotter: BALLAST, Schienen: 6 };
  return [
    ...gas,
    ...centres.map(([town]): Placed => [town, ['Bw', { Kohle: 10 }, {}]]),
    ...shared(capital, 'Bahnbau', track, {}),
    ...shared(centres, 'Handwerk', {}, crafts),
  ];
}

function townSite([name, size]: Town): Site {
  const { needs, name: kind } = TOWNS[size];
  return {
    id: `${stationId(name)}/ort`,
    name: kind,
    icon: 'Stückgut',
    station: stationId(name),
    inputs: NEED_IDS.map((need) => port(need, needs[need])),
    outputs: [],
    town: size,
  };
}

function workSite([town, [name, inputs, outputs]]: Placed, i: number): Site {
  const good = [...Object.keys(outputs), ...Object.keys(inputs)][0];
  return {
    id: `${stationId(town)}/${i + 1}`,
    name,
    icon: isCommodity(good) ? good : 'Stückgut',
    station: stationId(town),
    inputs: ports(inputs),
    outputs: ports(outputs),
  };
}

export function sitesOf(state: State): Site[] {
  const own = state.towns.flatMap(([town, , , , , ...works]) =>
    works.map((w): Placed => [town, w]),
  );
  const common = [
    ...foodWorks(state),
    ...buildingWorks(state),
    ...publicWorks(state),
  ];
  return [
    ...state.towns.map(townSite),
    ...[...own, ...common].map((placed, i) => workSite(placed, i)),
  ];
}
