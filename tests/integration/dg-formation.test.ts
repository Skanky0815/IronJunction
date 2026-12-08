import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createGame } from '../../src/simulation/fixed-timetable';
import { validateSave } from '../../src/persistence/save';
import { applyCommand } from '../../src/simulation/engine';
import {
  brakeEquipment,
  freightBrakeReport,
  freightBrakemen,
} from '../../src/simulation/freight-brakes';
import {
  throughDrafts,
  throughWagonIds,
} from '../../src/simulation/through-fleet';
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
        throughWagonIds('goods').toSorted(),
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
  expect(formation.brakemen.length).toBeLessThan(cabs.length);
  expect(violations(s, formation.order, [])).not.toEqual([]);
});

it('replaces a draft with a too long unbraked run by a valid formation', () => {
  const s = createGame();
  const [pwg, ...rest] = throughWagonIds('goods');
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
  const drafts = [bad, ...throughDrafts('goods', 3, DAY)];
  const chosen = chooseFormation(s.vehicles, locomotive, drafts, rule)!;
  expect(chosen.order).not.toEqual(bad);
  expect(violations(s, chosen.order, chosen.brakemen)).toEqual([]);
});

it('keeps order and manned brakes of a running Dg across save and load', () => {
  const s = createGame();
  s.time = 21 * 3600;
  applyCommand(s, { type: 'endDay' });
  s.goods!.nextDue = s.time;
  runUntil(s, (s) => s.goods!.phase !== 'scheduled', 40000);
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
