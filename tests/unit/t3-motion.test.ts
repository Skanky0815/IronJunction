import { DisplayPool } from '../../src/rendering/display-pool';
import { createWorldT3 } from '../../src/rendering/world-view-t3';
import type { Container } from '../../src/rendering/scene';
import { vehiclePoses } from '../../src/simulation/track';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  initialT3Motion,
  t3GameMotion,
} from '../../src/rendering/t3-game-motion';
import { T3_GEOMETRY } from '../../src/shared/t3-geometry';

it('leitet die Radphase aus der Fahrstrecke ab und friert in Pause ein', () => {
  const s = createWorld(),
    v = s.vehicles['lok-01'],
    c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  s.paused = false;
  c.speed = 2;
  let motion = t3GameMotion(initialT3Motion(v), v, s);
  for (let i = 0; i < 40; i++) {
    s.time += 0.05;
    v.mileage += (2 * Math.PI * T3_GEOMETRY.radius) / 40 / 1000;
    motion = t3GameMotion(motion, v, s);
  }
  expect(motion.phase).toBeCloseTo(-2 * Math.PI, 7);
  s.paused = true;
  expect(t3GameMotion(motion, v, s)).toEqual(motion);
});
it('öffnet Deckel nur für den passenden Dienst im Stillstand und schließt bei Fahrt', () => {
  const s = createWorld(),
    v = s.vehicles['lok-01'],
    c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  let motion = t3GameMotion(initialT3Motion(v), v, s);
  s.paused = false;
  c.service = { kind: 'water', remaining: 20 };
  s.time += 1.25;
  motion = t3GameMotion(motion, v, s);
  expect(motion.water).toBeCloseTo(0.5);
  expect(motion.coal).toBe(0);
  c.speed = 1;
  s.time += 0.05;
  expect(t3GameMotion(motion, v, s).water).toBe(0);
});

it('zeichnet eine stehende T3 ohne Deckelbewegung nicht wegen der Uhrzeit neu', () => {
  const s = createWorld(),
    v = s.vehicles['lok-01'],
    scene = createWorldT3({}),
    pool = new DisplayPool<Container>(),
    pose = vehiclePoses(s).find((p) => p.id === v.id)!;
  scene.place(pool, v, false, pose);
  expect(scene.update(s)).toBe(true);
  const object = pool.layer.children[0];
  s.time += 1;
  expect(scene.update(s)).toBe(false);
  scene.place(pool, v, true, pose);
  expect(pool.layer.children[0]).toBe(object);
  object.destroy({ children: true, context: true });
});
