import type { CargoOrder, GameState } from '../shared/types';
import type { Commodity } from '../shared/economy-types';
import { industry, siteIndustry, siteLabel } from './industries';
import { radio } from './radio';
import type { VoiceLine } from '../shared/voice-lines';
import { siteCharacter, speakerLabel } from '../shared/characters';

const GOODS: Record<Commodity, [string, boolean]> = {
  Rundholz: ['die Stämme', true],
  Schnittholz: ['die Bretter', true],
  Stückgut: ['die Kisten', true],
  Expressgut: ['die Expresskisten', true],
  Post: ['die Postsäcke', true],
  Schotter: ['der Schotter', false],
  Kohle: ['die Kohle', false],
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
    ? `${wagons} beladen, ${one ? 'ist' : 'sind'} bereit für die Übergabe nach ${industry(o.to).name}.`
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
      to: o.operation === 'load' ? industry(o.to).name : '',
      goods: GOODS[o.commodity][0],
      goodsMany: GOODS[o.commodity][1] ? '1' : '0',
    },
  };
}

export function reportCargoJob(s: GameState, orders: CargoOrder[]) {
  if (!orders.length) return;
  const site = siteIndustry(orders[0].site);
  const speaker = siteCharacter(orders[0].site);
  const call = {
    role: 'industry' as const,
    from: speakerLabel(speaker, siteLabel(orders[0].site)),
    ...(speaker ? { speaker } : {}),
    targets: [
      { kind: 'vehicle' as const, id: orders[0].vehicleId },
      { kind: 'industry' as const, id: site.id },
    ],
    line: cargoLine(s, orders),
  };
  radio(s, call, cargoMessage(s, orders), 'success');
}

export function reportCargo(s: GameState, finished: CargoOrder[]) {
  const reported: CargoOrder[] = [];
  for (const o of finished) {
    if (o.site === 'mine' || reported.some((r) => sameJob(r, o))) continue;
    const job = (o.operation === 'unload' ? finished : s.orders).filter((x) =>
      sameJob(x, o),
    );
    if (o.operation === 'load' && job.some((x) => x.phase === 'working'))
      continue;
    reported.push(o);
    reportCargoJob(
      s,
      job.filter((x) => x.phase === 'ready'),
    );
  }
}

function unloadingCall(orders: CargoOrder[]) {
  const [o] = orders;
  const site = siteIndustry(o.site);
  const speaker = siteCharacter(o.site);
  return {
    role: 'industry' as const,
    from: speakerLabel(speaker, siteLabel(o.site)),
    ...(speaker ? { speaker } : {}),
    targets: [
      { kind: 'vehicle' as const, id: o.vehicleId },
      { kind: 'industry' as const, id: site.id },
    ],
    line: {
      id: 'cargo-unloading' as const,
      vars: { site: site.name, count: String(orders.length) },
    },
  };
}

export function reportUnloadStart(s: GameState, started: CargoOrder[]) {
  const sites = [...new Set(started.map((o) => siteIndustry(o.site).id))];
  for (const id of sites) {
    const orders = started.filter((o) => siteIndustry(o.site).id === id);
    const wagons =
      orders.length === 1
        ? `Wagen ${s.vehicles[orders[0].vehicleId].number}`
        : `${orders.length} Wagen`;
    radio(
      s,
      unloadingCall(orders),
      `${industry(id).name}: Entladung von ${wagons} beginnt.`,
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
