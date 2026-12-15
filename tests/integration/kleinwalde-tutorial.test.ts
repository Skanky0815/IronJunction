import { signalAspect } from '../../src/simulation/signalling';
import { expect, it } from 'vitest';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { applyCommand, tick } from '../../src/simulation/engine';
import { course, progress } from '../../src/ui/tutorial/kleinwalde';
import { busy, front, locomotive } from '../../src/ui/tutorial/steps';

it('führt mit Albrechts Aktionen vom Vorsignal bis zur aufgelösten Ausfahrt', () => {
  const s = kleinwalde();
  const steps = course(s);
  let index = 0;
  const visited = new Set<string>();
  for (let i = 0; i < 100000 && index < steps.length; i++) {
    const c = locomotive(s);
    const step = steps[index];
    visited.add(step.chapter);
    if (!busy(s, c) && step.command) applyCommand(s, step.command(s, c));
    else if (s.paused) applyCommand(s, { type: 'pause' });
    else tick(s);
    index = progress(s, steps, index);
  }
  expect(index, steps[index]?.label).toBe(steps.length);
  expect(visited.size).toBe(5);
  expect(front(s, locomotive(s)).edgeId).toBe('line');
  expect(locomotive(s).vehicleIds).toHaveLength(6);
  expect(s.preparedRoutes).toHaveLength(0);
  for (const id of ['A', 'Va', 'P']) expect(signalAspect(s, id)).toBe('halt');
  expect(s.orders.map((o) => o.commodity).sort()).toEqual([
    'Getreidesäcke',
    'Kartoffeln',
    'Rundholz',
  ]);
  expect(s.orders.every((o) => o.phase === 'ready')).toBe(true);
}, 15000);
