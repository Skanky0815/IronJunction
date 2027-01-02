import { expect, it } from 'vitest';
import { shunterSpot } from '../../src/rendering/shunter-spot';
import { applyCommand, FIXED_DT, tick } from '../../src/simulation/engine';
import { journeyTarget } from '../../src/simulation/journey-target';
import {
  offsets,
  uncouplingTimes,
  WALK_SPEED,
} from '../../src/simulation/shunter-uncoupling';
import { level } from '../../src/test-levels/levels/rangierer-rueckweg';

function returning() {
  const s = level.build();
  s.paused = false;
  const [c] = s.consists;
  const run = (seconds: number) => {
    for (let i = 0; i < seconds / FIXED_DT; i++) tick(s);
  };
  const drive = (distance: number) =>
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'gleis',
      distance,
    });
  const spot = () => {
    const p = shunterSpot(s, c);
    if (p?.kind !== 'ground') throw Error('Rangierer fehlt am Gleis.');
    return p;
  };
  return { s, c, run, drive, spot };
}

it.each([4, 7])(
  'geht bei vier plus zehn Wagen ohne Umweg zur Kupplung %i',
  (after) => {
    const { s, c, run, drive, spot } = returning();
    const ids = [...c.vehicleIds];
    const before = spot();
    const joint = offsets(s, ids)[after];
    drive(275);
    applyCommand(s, { type: 'split', consistId: c.id, after });
    const work = c.uncoupling!;
    expect(work.nextGoal).toBeUndefined();
    expect(spot().along).toBeCloseTo(before.along);
    expect(work.walk).toBeCloseTo(Math.abs(joint - before.along));
    run(1);
    expect(spot().along).toBeCloseTo(
      before.along + Math.sign(joint - before.along) * WALK_SPEED,
    );
    applyCommand(s, { type: 'split', consistId: c.id, after: after + 1 });
    expect(c.uncoupling).toBe(work);
    const t = uncouplingTimes(work);
    run(t.split - work.elapsed - 0.2);
    expect(c.vehicleIds).toEqual(ids);
    run(0.3);
    expect(c.vehicleIds).toEqual(ids.slice(0, after));
    expect(s.consists.flatMap((x) => x.vehicleIds)).toEqual(ids);
    expect(
      s.events.every(
        (e) => !e.message.endsWith('Fritz ist wieder auf der Bühne.'),
      ),
    ).toBe(true);
    run(5);
    expect(c.uncoupling).toBeUndefined();
    expect(c.target).toBeNull();
    expect(
      s.events.filter((e) =>
        e.message.endsWith('Fritz ist wieder auf der Bühne.'),
      ),
    ).toHaveLength(1);
  },
);

it('merkt das letzte gültige Ziel vor und verwirft es bei Halt', () => {
  const { s, c, run, drive } = returning();
  drive(275);
  drive(286);
  drive(-1);
  expect(journeyTarget(s, c)).toMatchObject({ kind: 'plan', distance: 286 });
  expect(c.target).toBeNull();
  expect(c.journey).toBeUndefined();
  expect(s.reservations).toHaveLength(0);
  applyCommand(s, { type: 'stop', consistId: c.id });
  expect(journeyTarget(s, c)).toBeNull();
  const u = c.uncoupling!;
  run(uncouplingTimes(u).total - u.elapsed + 1);
  expect(c.uncoupling).toBeUndefined();
  expect(c.head).toBeCloseTo(245);
  expect(c.target).toBeNull();
});

it('übernimmt einen Abstellauftrag auf dem Rückweg und wartet mit der Fahrt', () => {
  const { s, c, run, drive } = returning();
  drive(270);
  const ids = c.vehicleIds.slice(7);
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [
      { kind: 'detach', wagonIds: ids, label: 'Abstellen' },
      { kind: 'drive', edgeId: 'gleis', distance: 290, label: 'Vorziehen' },
    ],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  run(0.15);
  const work = c.uncoupling!;
  expect(work.startAlong).toBeDefined();
  expect(work.nextGoal).toBeUndefined();
  run(uncouplingTimes(work).split - work.elapsed + 0.2);
  expect(c.vehicleIds).toHaveLength(7);
  expect(c.target).toBeNull();
  run(5);
  expect(journeyTarget(s, c)).toMatchObject({ distance: 290 });
});
