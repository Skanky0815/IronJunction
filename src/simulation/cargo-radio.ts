import { commodityName } from '../shared/commodity-name';
import { siteCharacter } from './level-voices';
import { localDelivery } from './level-freight';
import type { CargoOrder, GameState } from '../shared/types';
import type { Commodity } from '../shared/economy-types';
import { isQuarry, industry, siteIndustry, siteLabel } from './industries';
import { radio } from './radio';
import type { VoiceLine } from '../shared/voice-lines';
import { speakerLabel } from '../shared/characters';

const GOODS: Record<Commodity, [string, boolean]> = {
  Kartoffeln: ['die Kartoffeln', true],
  Getreidesäcke: ['die Getreidesäcke', true],
  Rundholz: ['die Stämme', true],
  Schnittholz: ['die Bretter', true],
  Stückgut: ['die Kisten', true],
  Expressgut: ['die Expresskisten', true],
  Bier: ['die Bierfässer', true],
  Seefisch: ['die Fischkörbe', true],
  Post: ['die Postsäcke', true],
  Schotter: ['der Schotter', false],
  Kohle: ['die Kohle', false],
  'Leere Fässer': ['die leeren Fässer', true],
  'Leere Stückgutkisten': ['die leeren Stückgutkisten', true],
  Malz: ['das Malz', false],
  Mehl: ['das Mehl', false],
  Zuckerrüben: ['die Zuckerrüben', true],
  Zucker: ['der Zucker', false],
  Rübenschnitzel: ['die Rübenschnitzel', true],
  Vieh: ['das Vieh', false],
  Pferde: ['die Pferde', true],
  Fleisch: ['das Fleisch', false],
  Rohmilch: ['die Rohmilch', false],
  Trinkmilch: ['die Trinkmilch', false],
  Käse: ['der Käse', false],
  Eisenerz: ['das Eisenerz', false],
  Kalkstein: ['der Kalkstein', false],
  'Gebrannter Kalk': ['der gebrannte Kalk', false],
  Ton: ['der Ton', false],
  Ziegel: ['die Ziegel', true],
  Dachpfannen: ['die Dachpfannen', true],
  Stahlprofile: ['die Stahlprofile', true],
  Schienen: ['die Schienen', true],
  Maschinen: ['die Maschinen', true],
  'Größere Fahrzeuge': ['die Fahrzeuge', true],
  Weißblech: ['das Weißblech', false],
  Konserven: ['die Konserven', true],
  Salz: ['das Salz', false],
  Petroleum: ['das Petroleum', false],
  Teer: ['der Teer', false],
};

function sameJob(a: CargoOrder, b: CargoOrder) {
  return (
    a.transportId === b.transportId &&
    a.operation === b.operation &&
    a.site === b.site
  );
}

function cargoMessage(s: GameState, orders: CargoOrder[]) {
  const [o] = orders;
  const one = orders.length === 1;
  const wagons = one
    ? `Wagen ${s.vehicles[o.vehicleId].number}`
    : `${orders.length} Wagen`;
  return o.operation === 'load'
    ? `${wagons} beladen, ${one ? 'ist' : 'sind'} bereit für die Übergabe nach ${industry(o.to, s).name}.`
    : `${wagons} entladen, ${one ? 'ist' : 'sind'} leer und frei.`;
}

function cargoLine(s: GameState, orders: CargoOrder[]): VoiceLine {
  const [o] = orders;
  const wagons =
    orders.length === 1
      ? `Wagen ${s.vehicles[o.vehicleId].number}`
      : `${orders.length} Wagen`;
  return {
    id: o.operation === 'load' ? 'cargo-loaded' : 'cargo-unloaded',
    vars: {
      wagons,
      count: String(orders.length),
      to: o.operation === 'load' ? industry(o.to, s).name : '',
      goods: GOODS[o.commodity][0],
      goodsMany: GOODS[o.commodity][1] ? '1' : '0',
    },
  };
}

export function cargoCall(s: GameState, o: CargoOrder, line: VoiceLine) {
  const speaker = siteCharacter(s, o.site);
  return {
    role: 'industry' as const,
    from: speakerLabel(speaker, siteLabel(o.site, s)),
    ...(speaker ? { speaker } : {}),
    targets: [
      { kind: 'vehicle' as const, id: o.vehicleId },
      { kind: 'industry' as const, id: siteIndustry(o.site, s).id },
    ],
    line,
  };
}

export function reportLoadingStart(s: GameState, o: CargoOrder) {
  const line = cargoLine(s, [o]);
  const call = cargoCall(s, o, { ...line, id: 'cargo-loading' });
  radio(
    s,
    call,
    `${siteLabel(o.site, s)} · ${line.vars.wagons} wird mit ${commodityName(o.commodity)} beladen.`,
  );
}

export function reportQuarryStart(s: GameState, o: CargoOrder) {
  const site = siteIndustry(o.site, s).name;
  const call = cargoCall(s, o, { id: 'quarry-loading', vars: { site } });
  radio(s, call, `${site} beginnt mit der Beladung.`);
}

export function reportCargoJob(s: GameState, orders: CargoOrder[]) {
  if (!orders.length) return;
  const call = cargoCall(s, orders[0], cargoLine(s, orders));
  radio(s, call, cargoMessage(s, orders), 'success');
}

export function reportCargo(s: GameState, finished: CargoOrder[]) {
  const reported: CargoOrder[] = [];
  for (const o of finished) {
    if (
      isQuarry(s, o.site) ||
      s.consists.some((c) => c.quarry?.orderIds.includes(o.id)) ||
      reported.some((r) => sameJob(r, o))
    )
      continue;
    const job = (
      o.operation === 'unload' || localDelivery(s, o.to) ? finished : s.orders
    ).filter((x) => sameJob(x, o));
    if (o.operation === 'load' && job.some((x) => x.phase === 'working'))
      continue;
    reported.push(o);
    reportCargoJob(
      s,
      job.filter((x) => x.phase === 'ready'),
    );
  }
}

function unloadingCall(s: GameState, orders: CargoOrder[]) {
  const [o] = orders;
  return cargoCall(s, o, {
    id: 'cargo-unloading',
    vars: { site: siteIndustry(o.site, s).name, count: String(orders.length) },
  });
}

export function reportUnloadStart(s: GameState, started: CargoOrder[]) {
  const sites = [...new Set(started.map((o) => siteIndustry(o.site, s).id))];
  for (const id of sites) {
    const orders = started.filter((o) => siteIndustry(o.site, s).id === id);
    const wagons =
      orders.length === 1
        ? `Wagen ${s.vehicles[orders[0].vehicleId].number}`
        : `${orders.length} Wagen`;
    radio(
      s,
      unloadingCall(s, orders),
      `${industry(id, s).name}: Entladung von ${wagons} beginnt.`,
    );
  }
}

export function freshUnloads(s: GameState) {
  return s.orders.filter(
    (o) =>
      o.phase === 'working' &&
      o.operation === 'unload' &&
      o.remaining === o.duration,
  );
}
