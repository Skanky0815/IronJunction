import {
  LOADING_START,
  loadingWorld,
} from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import type { Consist, GameState, Vehicle } from '../../src/shared/types';
import type { TransferTrip } from '../../src/shared/transfer-types';
import { createWorld } from '../../src/simulation/world';
import { createGame } from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { wagonClass, wagonClasses } from '../../src/simulation/wagon-classes';
import { WAGON_SPEEDS } from '../../src/simulation/wagon-speeds';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import {
  standardVariant,
  wagonVariantOptions,
} from '../../src/simulation/vehicle-variants';
import {
  locomotiveClass,
  locomotiveClasses,
} from '../../src/simulation/locomotive-classes';
import {
  consistVmax,
  currentVmax,
  DIVERGING_LIMIT,
  KMH,
  pathRestrictions,
  SHUNTING_LIMIT,
  TENDER_FIRST_LIMIT,
} from '../../src/simulation/speed-profile';
import {
  inboundRun,
  LINE_VMAX,
  lineRun,
  outboundRun,
  runLimit,
  runVmax,
} from '../../src/simulation/line-run';
import { lineForecast } from '../../src/simulation/line-forecast';
import { manBrakes } from '../../src/simulation/brake-manning';
import { trainBrakeRule } from '../../src/simulation/train-brakemen';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { scenarios } from '../helpers/scenarios';

const P8 = 'Preußische P 8';
const S9 = 'Preußische S 9';
const S101 = 'Preußische S 10.1';
const T11 = 'Preußische T 11';
const G81 = 'Preußische G 8.1';

let serial = 0;

function loco(s: GameState, model: string, facing: 1 | -1 = 1) {
  const id = `probe-${++serial}`;
  const v = purchasedVehicle({
    id,
    model,
    serial,
    time: 0,
    visit: null,
    pickup: null,
  });
  s.vehicles[id] = { ...v, facing };
  return id;
}

function wagon(s: GameState, key: string, load = 0, brakeCab = false) {
  const c = wagonClasses.find((x) => x.key === key)!;
  const id = `probe-${++serial}`;
  const v = wagonVehicle(
    c,
    { id, number: `${c.mark} ${serial}`, owner: 'Test' },
    { ...standardVariant, brakeCab: brakeCab || c.cab === 'always' },
  );
  s.vehicles[id] = { ...v, load, facing: 1 };
  return id;
}

function wagons(s: GameState, key: string, n: number, load = 0, cab = false) {
  return Array.from({ length: n }, () => wagon(s, key, load, cab));
}

function probe(
  vehicleIds: string[],
  mode: Consist['movementMode'] = 'train',
  id = `zug-${++serial}`,
): Consist {
  return {
    id,
    movementMode: mode,
    vehicleIds,
    path: [{ edgeId: 'g1', direction: 1 }],
    head: 100,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: '',
  };
}

const kmh = (limit: number) => Math.round((limit / KMH) * 1000) / 1000;
const vmaxOf = (s: GameState, c: Consist, brakemen?: string[]) => {
  const v = consistVmax(s, c, c.movementMode, brakemen);
  return { kmh: kmh(v.limit), reason: v.reason };
};

function stubTrip(s: GameState, c: Consist, brakemen: string[]) {
  const trip = {
    id: `trip-${c.id}`,
    consistId: c.id,
    locomotiveId: c.vehicleIds[0],
    neighbourId: 'lindenau',
    portalId: 'east',
    direction: 'east',
    train: { category: 'Üb', number: 99 },
    phase: 'departed',
    offered: false,
    orderedAt: 0,
    departedAt: 0,
    arrivedAt: null,
    returnAt: null,
    waitReason: '',
    formation: {
      key: c.id,
      brakemen,
      acceptViolations: false,
      crewCost: 0,
      settled: false,
    },
  } as unknown as TransferTrip;
  s.transfers.trips.push(trip);
}

function catalogSpeed(v: Vehicle) {
  return v.kind === 'locomotive'
    ? locomotiveClass(v.model)?.maxSpeed
    : wagonClass(v.model)?.maxSpeed;
}

describe('Fahrzeug-Vmax aus den Stammdaten', () => {
  it('gibt jeder Wagenbauart eine eigene, gekennzeichnete Vmax ohne Standardwert', () => {
    const keys = wagonClasses.map((c) => c.key);
    expect(Object.keys(WAGON_SPEEDS).sort()).toEqual([...keys].sort());
    for (const c of wagonClasses) {
      expect(c.maxSpeed).toBe(WAGON_SPEEDS[c.key]);
      expect(c.maxSpeed).toBeGreaterThan(0);
      if (c.key === 'pr1184' || c.key === 'pr2842' || c.key === 'mffe4920') {
        expect(c.maxSpeed).toBe(
          c.key === 'pr2842' ? 90 : c.key === 'pr1184' ? 80 : 40,
        );
        expect(c.assumed).not.toContain('Höchstgeschwindigkeit');
      } else expect(c.assumed).toContain('Höchstgeschwindigkeit');
    }
    expect(wagonClasses.find((c) => c.key === 'c3')!.maxSpeed).toBe(90);
    expect(wagonClasses.find((c) => c.key === 'c4u')!.maxSpeed).toBe(110);
    expect(wagonClasses.find((c) => c.key === 'iic13')!.maxSpeed).toBe(100);
  });

  it('übernimmt Katalogwerte unverändert in jede erzeugte Variante', () => {
    for (const c of wagonClasses)
      for (const brakeCab of wagonVariantOptions(c).brakeCab) {
        const v = wagonVehicle(
          c,
          { id: 'x', number: 'x', owner: 'Test' },
          { ...standardVariant, brakeCab },
        );
        expect(v.maxSpeed, c.key).toBe(c.maxSpeed);
      }
    const s = createWorld();
    for (const c of locomotiveClasses)
      expect(s.vehicles[loco(s, c.model)].maxSpeed, c.model).toBe(c.maxSpeed);
  });

  it('erzeugt Start- und Dienstfahrzeuge mit ihrer Katalog-Vmax', () => {
    for (const s of [createWorld(), createGame()])
      for (const v of Object.values(s.vehicles))
        expect(v.maxSpeed, `${v.id} ${v.model}`).toBe(catalogSpeed(v));
  });
});

describe('Gemeinsame Verbands-Vmax', () => {
  it('begrenzt Lz nur durch die Lok und gemischte Verbände durch den langsamsten Wagen', () => {
    const s = createWorld();
    const p8 = loco(s, P8);
    expect(vmaxOf(s, probe([p8]))).toEqual({ kmh: 100, reason: 'Lok' });
    expect(vmaxOf(s, probe([loco(s, S101)]))).toEqual({
      kmh: 120,
      reason: 'Lok',
    });
    const coaches = wagons(s, 'cc', 3);
    expect(vmaxOf(s, probe([p8, ...coaches]))).toEqual({
      kmh: 100,
      reason: 'Lok',
    });
    const post = wagon(s, 'pwpost');
    expect(vmaxOf(s, probe([p8, ...coaches, post]))).toEqual({
      kmh: 80,
      reason: 'Wagen',
    });
    const goods = wagon(s, 'g');
    expect(vmaxOf(s, probe([p8, ...coaches, post, goods]))).toEqual({
      kmh: 65,
      reason: 'Wagen',
    });
  });

  it('erreicht die Beispielwerte für T 11, P 8 und S 9', () => {
    const s = createWorld();
    const t11 = [loco(s, T11), ...wagons(s, 'c3', 3)];
    expect(vmaxOf(s, probe(t11))).toEqual({ kmh: 80, reason: 'Lok' });
    const p8 = [loco(s, P8), wagon(s, 'cc'), wagon(s, 'abc4'), wagon(s, 'cc')];
    expect(vmaxOf(s, probe(p8))).toEqual({ kmh: 100, reason: 'Lok' });
    const s9 = [loco(s, S9), ...wagons(s, 'c4u', 4)];
    expect(vmaxOf(s, probe(s9))).toEqual({ kmh: 110, reason: 'Lok' });
    expect(runVmax(s, probe(s9))).toEqual({
      limit: LINE_VMAX,
      reason: 'Strecke',
    });
    const withVan = [...s9, wagon(s, 'pw4u')];
    expect(vmaxOf(s, probe(withVan))).toEqual({ kmh: 100, reason: 'Wagen' });
    const loaded = [loco(s, S9), ...wagons(s, 'c4u', 4, 5)];
    expect(vmaxOf(s, probe(loaded))).toEqual({
      kmh: 102,
      reason: 'Bremsregel',
    });
  });

  it('wendet Rangierfahrt, Tender voraus und abzweigende Weiche an', () => {
    const s = createWorld();
    const ids = [loco(s, P8), ...wagons(s, 'c3', 2)];
    expect(consistVmax(s, probe(ids, 'shunt'))).toEqual({
      limit: SHUNTING_LIMIT,
      reason: 'Rangierfahrt',
    });
    const back = [loco(s, P8, -1), ...wagons(s, 'c3', 2)];
    expect(consistVmax(s, probe(back))).toEqual({
      limit: TENDER_FIRST_LIMIT,
      reason: 'Tender voraus',
    });
    const c = probe(ids);
    c.path = [
      { edgeId: 'west', direction: 1 },
      { edgeId: 'ab', direction: 1 },
    ];
    const turnout = pathRestrictions(s.network, c.path).find(
      (r) => r.limit === DIVERGING_LIMIT,
    )!;
    c.head = turnout.from + 1;
    expect(currentVmax(s, c)).toEqual({
      limit: DIVERGING_LIMIT,
      reason: 'abzweigende Weiche',
    });
  });

  it('liefert für gleichen Verband unabhängig von Gattung und Steuerung dieselbe Vmax', () => {
    const s = createWorld();
    const ids = [loco(s, G81), wagon(s, 'pwg'), ...wagons(s, 'g', 6, 14, true)];
    const rule = trainBrakeRule(s);
    const men = manBrakes(
      ids.map((id) => s.vehicles[id]),
      rule,
    )!;
    const results = (['P', 'Dg', 'Üb', 'S', 'D'] as const).map((category) => {
      const c = probe(ids);
      c.train = { category, number: 1 } as Consist['train'];
      return vmaxOf(s, c, men);
    });
    const trip = probe(ids);
    stubTrip(s, trip, men);
    results.push(vmaxOf(s, trip));
    for (const r of results) expect(r).toEqual(results[0]);
    expect(results[0].reason).toBe('Bremsregel');
  });

  it('verwendet für automatische Dienste und eigene Züge dieselbe Berechnung', () => {
    const s = createGame();
    s.time = LOADING_START;
    applyCommand(s, { type: 'requestFreight' });
    const ai = s.consists.find((c) => c.id === s.freight!.consistId)!;
    const clone = probe(ai.vehicleIds);
    expect(vmaxOf(s, clone, s.freight!.brakemen)).toEqual(vmaxOf(s, ai));
  });
});

describe('Bremsregel-Vmax der Übergabe (#288)', () => {
  function formation(s: GameState, load: number) {
    return [loco(s, G81), wagon(s, 'pwg'), ...wagons(s, 'g', 6, load, true)];
  }

  it('lässt besser gebremste Übergaben schneller als 30 km/h fahren', () => {
    const s = createWorld();
    const rule = trainBrakeRule(s);
    const light = formation(s, 8);
    const minimal = manBrakes(
      light.map((id) => s.vehicles[id]),
      rule,
    )!;
    const all = light.slice(1);
    const sparse = probe(light);
    stubTrip(s, sparse, minimal);
    const manned = probe(light);
    stubTrip(s, manned, all);
    const a = vmaxOf(s, sparse),
      b = vmaxOf(s, manned);
    expect(a.reason).toBe('Bremsregel');
    expect(a.kmh).toBeGreaterThan(30);
    expect(b).toEqual({ kmh: 55, reason: 'Lok' });
    const runA = lineRun(s, sparse, 9000, false),
      runB = lineRun(s, manned, 9000, false);
    expect(runA.peak).toBeCloseTo(a.kmh * KMH, 5);
    expect(runB.peak).toBeGreaterThan(runA.peak + 5 * KMH);
    expect(runB.peak).toBeLessThanOrEqual(55 * KMH + 1e-9);
    expect(runB.seconds).toBeLessThan(runA.seconds);
  });

  it('macht einen schwerer beladenen Verband langsamer und lässt die Lz frei', () => {
    const s = createWorld();
    const rule = trainBrakeRule(s);
    const light = formation(s, 8);
    const heavy = formation(s, 15);
    const pick = (ids: string[]) =>
      manBrakes(
        ids.map((id) => s.vehicles[id]),
        rule,
      )!.map((id) => ids.indexOf(id));
    const men = pick(heavy);
    const lightTrip = probe(light);
    stubTrip(
      s,
      lightTrip,
      men.map((i) => light[i]),
    );
    const heavyTrip = probe(heavy);
    stubTrip(
      s,
      heavyTrip,
      men.map((i) => heavy[i]),
    );
    const l = vmaxOf(s, lightTrip),
      h = vmaxOf(s, heavyTrip);
    expect(h.kmh).toBeGreaterThanOrEqual(30);
    expect(h.kmh).toBeLessThan(l.kmh);
    expect(vmaxOf(s, probe([light[0]]))).toEqual({ kmh: 55, reason: 'Lok' });
  });

  it('zeigt die zulässige Geschwindigkeit der gewählten Bremser in der Zugbildung', () => {
    const s = scenarios.t3WithLoadedWagonsAtGravelWorks();
    const c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
    const report = transferFormation(s, c, 'lindenau');
    const all = transferFormation(
      s,
      c,
      'lindenau',
      c.vehicleIds.filter((id) => id !== 'lok-01'),
    );
    expect(all.vmax.kmh).toBeGreaterThanOrEqual(report.vmax.kmh);
    expect(all.vmax.kmh).toBeLessThanOrEqual(40);
    const forecast = lineForecast(s, c, 'east', false, all.brakemen);
    expect(forecast.limit).toBeCloseTo(all.vmax.kmh * KMH, 9);
  });
});

describe('Kartenübergang', () => {
  it('behält das Verbandslimit in beiden Richtungen', () => {
    const s = loadingWorld();
    const ids = [loco(s, T11), ...wagons(s, 'c3', 3)];
    const c = probe(ids);
    const own = consistVmax(s, c).limit;
    const offstage = { ...c, offstage: 'east' as const };
    expect(consistVmax(s, offstage).limit).toBe(own);
    const portal = s.network.portals.find(
      (p) => p.link.kind === 'virtual' && p.link.neighbourId,
    )!;
    for (const run of [
      inboundRun(s, c, portal.id),
      outboundRun(s, c, portal.id),
    ])
      expect(run.limit).toBe(Math.min(LINE_VMAX, own));
    const fast = probe([loco(s, S101)]);
    expect(inboundRun(s, fast, portal.id).limit).toBe(LINE_VMAX);
    expect(inboundRun(s, fast, portal.id).peak).toBeLessThanOrEqual(
      LINE_VMAX + 1e-9,
    );
  });

  it('fährt eine echte Übergabe auf der Außenstrecke mit ihrer Verbands-Vmax', () => {
    const s = scenarios.t3WithLoadedWagonsAtGravelWorks();
    const c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'g3',
      distance: 300,
    });
    for (let i = 0; i < 80000 && (c.journey || c.target !== null); i++) tick(s);
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation: {
        ...transferFormation(s, c, 'lindenau'),
        acceptViolations: true,
      },
    });
    const trip = s.transfers.trips[0];
    let peak = 0;
    for (let i = 0; i < 200000 && trip.phase !== 'arrived'; i++) {
      tick(s);
      for (const line of s.lineBlocks)
        for (const t of line.trains)
          if (t.consistId === c.id) peak = Math.max(peak, t.speed);
    }
    const limit = runLimit(s, c);
    expect(limit).toBe(Math.min(LINE_VMAX, consistVmax(s, c, 'train').limit));
    expect(peak).toBeGreaterThanOrEqual(30 * KMH - 1e-9);
    expect(peak).toBeGreaterThan(limit - 0.5 * KMH);
    expect(peak).toBeLessThanOrEqual(limit + 1e-9);
  });
});
