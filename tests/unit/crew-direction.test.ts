import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { finishedLocomotive } from '../../src/simulation/finished-vehicles';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { crewToward } from '../../src/rendering/crew-direction';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';

it('follows the travel direction and keeps it while standing', () => {
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  const v = s.vehicles['lok-01'];
  expect(crewToward(s, 'lok-01')).toBe(v.facing);
  c.speed = 2;
  v.facing = -1;
  expect(crewToward(s, 'lok-01')).toBe(-1);
  c.speed = 0;
  v.facing = 1;
  expect(crewToward(s, 'lok-01')).toBe(-1);
  c.speed = 1;
  expect(crewToward(s, 'lok-01')).toBe(1);
});

it('turns only the driver, not the fireman or the locomotive', () => {
  for (const model of ['Preußische T 3', 'Preußische G 8.1']) {
    const ahead = locomotivePersonnel({ model }, false, 1);
    const back = locomotivePersonnel({ model }, false, -1);
    const role = (parts: typeof ahead, name: string) =>
      JSON.stringify(parts.filter((p) => p.id.includes(name)));
    expect(role(back, 'fireman')).toBe(role(ahead, 'fireman'));
    expect(role(back, 'driver')).not.toBe(role(ahead, 'driver'));
  }
});

it.each(locomotiveClasses.filter(finishedLocomotive))(
  'seats both crew members on $model unless the player drives',
  (v) => {
    for (const direction of [1, -1] as const) {
      const crew = locomotivePersonnel(v, false, direction);
      const remaining = locomotivePersonnel(v, false, direction, true);
      for (const role of ['driver', 'fireman']) {
        const heads = crew.filter(
          (p) => p.id === 'personnel:' + role + ':head',
        );
        expect(heads).toHaveLength(1);
        expect(Object.values(heads[0].position).every(Number.isFinite)).toBe(
          true,
        );
      }
      expect(remaining).toEqual(crew.filter((p) => p.id.includes('fireman')));
    }
  },
);
