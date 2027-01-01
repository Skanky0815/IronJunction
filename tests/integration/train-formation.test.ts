import { privateWagon, privateWagons } from '../../src/shared/private-wagons';
import { LOADING_START } from '../../src/test-levels/loading-world';
import { grantOffers } from '../helpers/line-arrival';
import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createGame } from '../../src/simulation/fixed-timetable';
import { validateSave } from '../../src/persistence/save';
import { applyCommand } from '../../src/simulation/engine';
import {
  brakeEquipment,
  freightBrakeReport,
  freightBrakeRule,
} from '../../src/simulation/freight-brakes';
import { freightBrakemen } from '../../src/simulation/train-brakemen';
import {
  throughDrafts,
  throughFleet,
  throughTrains,
  throughWagonIds,
  type Car,
} from '../../src/simulation/through-fleet';
import { goodsCars } from '../../src/simulation/through-pool';
import {
  chooseFormation,
  formThroughTrain,
  manBrakes,
  throughBrakeRule,
} from '../../src/simulation/through-formation';
import { formationViolations } from '../../src/simulation/transfer-formation';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { DAY } from '../../src/simulation/service-day';
import { runUntil } from '../helpers/scenario';

function formed(seed: number, day: number) {
  const s = createGame();
  s.seed = seed;
  s.time = day * DAY + 10 * 3600;
  return { s, formation: formThroughTrain(s, 'goods', s.goods!) };
}

function violations(s: GameState, order: string[], brakemen: string[]) {
  const rule = throughBrakeRule(s);
  const vehicles = [s.goods!.locomotiveId, ...order].map(
    (id) => s.vehicles[id],
  );
  return formationViolations(
    vehicles,
    brakemen,
    rule,
    freightBrakeReport(vehicles, rule, brakemen),
  );
}

it('forms every Dg with the Pwg in front and enough manned, spread brakes', () => {
  for (const seed of [1, 7, 42, 2024])
    for (const day of [0, 1, 2, 5]) {
      const { s, formation } = formed(seed, day);
      expect(wagonClass(s.vehicles[formation.order[0]].model)?.key).toBe('pwg');
      expect(formation.order.toSorted()).toEqual(
        throughWagonIds(throughTrains.goods).toSorted(),
      );
      expect(violations(s, formation.order, formation.brakemen)).toEqual([]);
      for (const id of formation.brakemen)
        expect(brakeEquipment(s.vehicles[id]).handWeight).toBeGreaterThan(0);
      expect(formed(seed, day).formation).toEqual(formation);
    }
});

it('does not count a brake cab as manned on its own', () => {
  const { s, formation } = formed(7, 1);
  const cabs = formation.order.filter(
    (id) => brakeEquipment(s.vehicles[id]).handWeight > 0,
  );
  expect(formation.brakemen.every((id) => cabs.includes(id))).toBe(true);
  expect(violations(s, formation.order, [])).not.toEqual([]);
});

it('replaces a draft with a too long unbraked run by a valid formation', () => {
  const s = createGame();
  const [pwg, ...rest] = throughWagonIds(throughTrains.goods);
  const bare = rest.filter(
    (id) => brakeEquipment(s.vehicles[id]).handWeight === 0,
  );
  const bad = [pwg, ...bare, ...rest.filter((id) => !bare.includes(id))];
  const rule = throughBrakeRule(s);
  const locomotive = s.goods!.locomotiveId;
  expect(
    manBrakes(
      [locomotive, ...bad].map((id) => s.vehicles[id]),
      rule,
    ),
  ).toBeNull();
  const drafts = [bad, ...throughDrafts(throughTrains.goods, 3, DAY)];
  const chosen = chooseFormation(s.vehicles, locomotive, drafts, rule)!;
  expect(chosen.order).not.toEqual(bad);
  expect(violations(s, chosen.order, chosen.brakemen)).toEqual([]);
});

it('keeps order and manned brakes of a running Dg across save and load', () => {
  const s = createGame();
  s.time = 21 * 3600;
  applyCommand(s, { type: 'endDay' });
  s.goods!.nextDue = s.time;
  runUntil(s, (s) => grantOffers(s) || s.goods!.phase !== 'scheduled', 40000);
  const c = s.consists.find((c) => c.id === s.goods!.consistId)!;
  expect(s.goods!.brakemen.length).toBeGreaterThan(0);
  if (!c.offstage)
    expect(freightBrakemen(s, c).toSorted()).toEqual(
      s.goods!.brakemen.toSorted(),
    );
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  expect(loaded.goods!.brakemen).toEqual(s.goods!.brakemen);
  expect(loaded.consists.find((x) => x.id === c.id)!.vehicleIds).toEqual(
    c.vehicleIds,
  );
  const bare = c.vehicleIds.find(
    (id) => brakeEquipment(s.vehicles[id]).handWeight === 0,
  )!;
  const broken = structuredClone(s);
  broken.goods!.brakemen.push(bare);
  expect(() => validateSave(broken)).toThrow();
});

it('varies Dg models per run within the length and braking limits', () => {
  const s = createGame();
  const rule = throughBrakeRule(s);
  const locomotive = s.vehicles[s.goods!.locomotiveId];
  const length = (cars: Car[]) =>
    Object.values(throughFleet(throughTrains.goods, cars)).reduce(
      (sum, v) => sum + v.length,
      0,
    );
  const limit = length(throughTrains.goods.cars);
  const kinds = new Set<string>();
  for (const seed of [1, 7, 42])
    for (let visit = 1; visit <= 8; visit++) {
      const cars = goodsCars(
        throughTrains.goods,
        seed,
        visit,
        rule,
        locomotive,
      );
      expect(
        goodsCars(throughTrains.goods, seed, visit, rule, locomotive),
      ).toEqual(cars);
      expect(length(cars)).toBeLessThanOrEqual(limit + 1e-6);
      const fleet = throughFleet(throughTrains.goods, cars);
      const ids = throughWagonIds(throughTrains.goods);
      expect(Object.keys(fleet)).toEqual(ids);
      const formation = chooseFormation(
        { ...s.vehicles, ...fleet },
        locomotive.id,
        throughDrafts(throughTrains.goods, seed, visit * DAY),
        rule,
      )!;
      expect(formation).not.toBeNull();
      for (const v of Object.values(fleet))
        kinds.add(`${v.model}:${v.brakeCab}:${v.cargo}`);
    }
  const base = Object.values(throughFleet(throughTrains.goods)).map(
    (v) => `${v.model}:${v.brakeCab}:${v.cargo}`,
  );
  expect(kinds.size).toBeGreaterThan(new Set(base).size + 8);
});

it('rejects a saved Dg whose wagon models do not match its run', () => {
  const s = createGame();
  s.time = 21 * 3600;
  applyCommand(s, { type: 'endDay' });
  s.goods!.nextDue = s.time;
  runUntil(s, (s) => grantOffers(s) || s.goods!.phase !== 'scheduled', 40000);
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  for (const id of throughWagonIds(throughTrains.goods))
    expect(loaded.vehicles[id].model).toBe(s.vehicles[id].model);
  const broken = structuredClone(s);
  const g = Object.values(broken.vehicles).find(
    (v) => v.id.startsWith('dg-wagen') && v.model.startsWith('G ·'),
  )!;
  const omk = Object.values(broken.vehicles).find((v) =>
    v.model.startsWith('Om ·'),
  )!;
  g.model = omk.model;
  expect(() => validateSave(broken)).toThrow();
});

it('forms the military special by the same rules', () => {
  const s = createGame();
  const formation = formThroughTrain(s, 'special', s.special!);
  expect(formation.order).toEqual(throughWagonIds(throughTrains.special));
  expect(formation.brakemen.length).toBeGreaterThan(0);
  const rule = throughBrakeRule(s, 'special');
  const vehicles = [s.special!.locomotiveId, ...formation.order].map(
    (id) => s.vehicles[id],
  );
  expect(
    formationViolations(
      vehicles,
      formation.brakemen,
      rule,
      freightBrakeReport(vehicles, rule, formation.brakemen),
    ),
  ).toEqual([]);
});

it('mans the inbound transfer by the rules and keeps it across save and load', () => {
  const s = createGame();
  s.time = LOADING_START;
  applyCommand(s, { type: 'requestFreight' });
  const f = s.freight!;
  const c = s.consists.find((c) => c.id === f.consistId)!;
  const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
  const rule = freightBrakeRule(s);
  expect(f.brakemen.length).toBeGreaterThan(0);
  expect(
    formationViolations(
      vehicles,
      f.brakemen,
      rule,
      freightBrakeReport(vehicles, rule, f.brakemen),
    ),
  ).toEqual([]);
  expect(validateSave(JSON.parse(JSON.stringify(s))).freight!.brakemen).toEqual(
    f.brakemen,
  );
  const broken = structuredClone(s);
  broken.freight!.brakemen.push(f.locomotiveId);
  expect(() => validateSave(broken)).toThrow();
});

it('only replaces unbraked covered Dg wagons with tanks and preserves the wagon identities', () => {
  const s = createGame();
  const rule = throughBrakeRule(s);
  const loco = s.vehicles[s.goods!.locomotiveId];
  const loads = new Set<string>();
  for (let visit = 1; visit <= 32; visit++) {
    const cars = goodsCars(throughTrains.goods, 42, visit, rule, loco);
    const original = goodsCars(
      throughTrains.goods,
      42,
      visit,
      rule,
      loco,
      false,
    );
    const fleet = throughFleet(throughTrains.goods, cars);
    expect(Object.keys(fleet)).toEqual(throughWagonIds(throughTrains.goods));
    cars.forEach((car, i) => {
      const v = Object.values(fleet)[i],
        t = privateWagon(v.model);
      if (car.key !== 'kessel' && !t) return expect(car).toEqual(original[i]);
      expect(original[i].mark).toBe('G');
      expect(original[i].brakeCab).toBeFalsy();
      if (t) {
        expect(v.number).toBe(t.number);
        expect(v.owner).toBe(t.owner);
        expect(v.load).toBe(t.cargo === 'Spiritus' ? t.capacity : 0);
        expect(brakeEquipment(v).handWeight > 0).toBe(t.braked);
        return;
      }
      expect(car.brakeCab).toBe(false);
      expect(car.load).toBe(14);
      loads.add(car.cargo);
    });
  }
  expect(loads).toEqual(new Set(['Petroleum', 'Spiritus']));
});

it('varies A6 coal wagons between Dg runs without replacing other loads', () => {
  const s = createGame();
  const rule = throughBrakeRule(s);
  const loco = s.vehicles[s.goods!.locomotiveId];
  const variants = new Set<boolean>();
  const counts = new Set<number>();
  for (let visit = 1; visit <= 24; visit++) {
    const cars = goodsCars(throughTrains.goods, 42, visit, rule, loco);
    const original = goodsCars(
      throughTrains.goods,
      42,
      visit,
      rule,
      loco,
      true,
      false,
    );
    counts.add(cars.filter((c) => c.key === 'omku').length);
    cars.forEach((car, i) => {
      if (car.key !== 'omku') return;
      expect(original[i].cargo).toBe('Kohle');
      expect(car.cargo).toBe('Kohle');
      expect(car.load).toBe(Math.min(15, original[i].load));
      variants.add(!!car.brakeCab);
    });
  }
  expect(variants.size).toBe(2);
  expect(counts.size).toBeGreaterThan(1);
});

it('rotates all current private wagons without duplicating a historical identity', () => {
  const s = createGame(),
    train = throughTrains.goods,
    rule = throughBrakeRule(s),
    loco = s.vehicles[s.goods!.locomotiveId];
  const seen = new Set<string>();
  for (
    let visit = 1;
    visit <= 1500 && seen.size < privateWagons.filter((t) => t.active).length;
    visit++
  ) {
    const fleet = throughFleet(train, goodsCars(train, 42, visit, rule, loco));
    const privateCars = Object.values(fleet).filter((v) =>
      privateWagon(v.model),
    );
    expect(privateCars.length).toBeLessThanOrEqual(1);
    for (const v of privateCars) seen.add(v.model);
  }
  expect(seen).toEqual(
    new Set(privateWagons.filter((t) => t.active).map((t) => t.model)),
  );
});

it.each(['Spiritus', 'Säure'])(
  'restores the Dg private wagon for %s with its actual identity and brake',
  (cargo) => {
    const s = createGame();
    const train = throughTrains.goods,
      rule = throughBrakeRule(s),
      loco = s.vehicles[s.goods!.locomotiveId];
    const seed = Array.from({ length: 200 }, (_, i) => i + 1).find((n) =>
      goodsCars(train, n, 1, rule, loco).some((car) =>
        privateWagons.some((t) => t.key === car.key && t.cargo === cargo),
      ),
    );
    expect(seed).toBeDefined();
    s.seed = seed!;
    s.goods!.nextDue = s.time;
    runUntil(
      s,
      (state) => grantOffers(state) || state.goods!.phase !== 'scheduled',
      40000,
    );
    const wagon = Object.values(s.vehicles).find(
      (v) => privateWagon(v.model)?.cargo === cargo,
    )!;
    expect(wagon).toBeDefined();
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    expect(loaded.vehicles[wagon.id]).toEqual(wagon);
    const invalid = structuredClone(s);
    invalid.vehicles[wagon.id].number = '000000';
    expect(() => validateSave(invalid)).toThrow();
  },
);
