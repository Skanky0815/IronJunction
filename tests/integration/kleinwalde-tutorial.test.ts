import { signalAspect } from '../../src/simulation/signalling';
import { expect, it } from 'vitest';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { tickKleinwaldeTutorial } from '../../src/simulation/kleinwalde-tutorial';
import { KW_LINE } from '../../src/simulation/kleinwalde-line';
import { occupancy } from '../../src/simulation/track';
import { applyCommand } from '../../src/simulation/engine';
import { course, progress } from '../../src/ui/tutorial/kleinwalde';
import { busy, front, locomotive } from '../../src/ui/tutorial/steps';
import { shuntingOrder } from '../../src/simulation/shunting-plan';

it('führt mit automatischer Einfahrt und manueller Ausfahrt durch Kleinwalde', () => {
  const s = kleinwalde();
  const steps = course(s);
  let index = 0;
  const visited = new Set<string>();
  const blockActions: string[] = [];
  const modes: string[] = [];
  expect(signalAspect(s, 'A')).toBe('halt');
  for (let i = 0; i < 100000 && index < steps.length; i++) {
    const c = locomotive(s);
    const step = steps[index];
    visited.add(step.chapter);
    if (step.visit) {
      index++;
      continue;
    }
    if (step.shunting && !shuntingOrder(s, 't11-01')) {
      applyCommand(s, {
        type: 'planShunting',
        locomotiveId: 't11-01',
        steps: step.shunting,
      });
      applyCommand(s, { type: 'startShunting', locomotiveId: 't11-01' });
    } else if (!busy(s, c) && step.command) {
      const command = step.command(s, c);
      if (command.type === 'interlockingMode') modes.push(command.mode);
      if (
        command.type === 'requestLinePermission' ||
        command.type === 'forwardBlock' ||
        command.type === 'returnBlock'
      )
        blockActions.push(command.type);
      if (command.type === 'movementMode' && command.mode === 'shunt')
        expect(
          s.lineBlocks.find((l) => l.id === KW_LINE)?.block,
        ).toBeUndefined();
      applyCommand(s, command);
    } else if (s.paused) applyCommand(s, { type: 'pause' });
    else tickKleinwaldeTutorial(s);
    index = progress(s, steps, index);
  }
  expect(index, steps[index]?.label).toBe(steps.length);
  expect(visited.size).toBe(4);
  expect(blockActions).toEqual(['requestLinePermission', 'forwardBlock']);
  expect(modes).toEqual(['automatic', 'manual']);
  expect(s.interlockingMode).toBe('manual');
  expect(front(s, locomotive(s)).edgeId).toBe('line');
  expect(locomotive(s).vehicleIds).toEqual([
    't11-01',
    'personenwagen-2',
    'personenwagen-1',
  ]);
  expect(locomotive(s).offstage).toBe(KW_LINE);
  expect(occupancy(s).every((o) => o.consistId !== locomotive(s).id)).toBe(
    true,
  );
  expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(
    Object.keys(s.vehicles).sort(),
  );
  expect(s.preparedRoutes).toHaveLength(0);
  for (const id of ['A', 'Va', 'P']) expect(signalAspect(s, id)).toBe('halt');
  expect(
    s.consists
      .filter((c) => !c.offstage)
      .flatMap((c) => c.vehicleIds)
      .sort(),
  ).toEqual(['wagen-03', 'wagen-04', 'wagen-05']);
}, 15000);
