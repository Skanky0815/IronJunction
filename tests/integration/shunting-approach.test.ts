import { assignLoad } from '../helpers/freight-orders';
import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { startStation } from '../../src/simulation/district';
import { applyCommand } from '../../src/simulation/engine';
import { dispatchShunting } from '../../src/simulation/shunting-dispatch';
import { inZone } from '../../src/simulation/cargo';
import { runUntil } from '../helpers/scenario';

const locomotiveId = 'gueter-t16';

function harbour(wagonIds: string[]) {
  const s = startStation('westhafen');
  s.time = 10 * 3600;
  s.paused = false;
  for (const id of wagonIds) assignLoad(s, id, 'k2', 'g4');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const wrongHandSwitches = (s: GameState) =>
  s.shunting[0].reason.match(/^Handweichen umstellen: (.*)\.$/)?.[1];

function setNamedSwitches(s: GameState) {
  for (const switchId of wrongHandSwitches(s)!.split(', '))
    applyCommand(s, { type: 'switch', switchId });
}

it('erkennt die zweite T 16.1 zwischen Hafenlok und Kohlewagen auf G1', () => {
  const s = harbour(['wagen-01', 'wagen-02']);
  const plan = () => dispatchShunting(s, 'hafen-t16', 'deliver');
  expect(plan).toThrow('Kein passender Fahrweg');
  expect(s.shunting).toHaveLength(0);
  const blocker = s.consists.find((c) => c.vehicleIds.includes(locomotiveId))!;
  blocker.offstage = 'westhafen';
  plan();
  expect(s.shunting[0].steps.map((step) => step.kind)).toEqual([
    'drive',
    'couple',
    'drive',
    'load',
  ]);
});

it('places coal wagons in the dead-end siding with the engine behind them', () => {
  const s = harbour(['wagen-01', 'wagen-02']);
  applyCommand(s, { type: 'dispatchShunting', locomotiveId, goal: 'deliver' });
  expect(s.shunting[0].steps.map((step) => step.kind)).toEqual([
    'couple',
    'drive',
    'load',
  ]);
  applyCommand(s, { type: 'startShunting', locomotiveId });
  runUntil(s, () => !!wrongHandSwitches(s));
  const active = s.network.switches.map((sw) => sw.active);
  runUntil(s, () => s.shunting[0].dispatch!.retryAt > s.time + 4);
  expect(s.network.switches.map((sw) => sw.active)).toEqual(active);
  setNamedSwitches(s);
  runUntil(s, () => s.shunting[0].status === 'done');
  expect(s.orders.every((o) => inZone(s, o))).toBe(true);
});
