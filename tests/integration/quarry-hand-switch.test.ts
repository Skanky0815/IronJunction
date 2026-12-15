import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { locate } from '../../src/simulation/track';
import { routeCommands } from '../../src/ui/shunting/route-pick';
import { applyCommand, tick } from '../../src/simulation/engine';
import { wireRuns } from '../../src/rendering/wires';

it('requires local operation of W11 and locks it while a route uses the siding', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'mineLead', direction: 1 }];
  c.head = s.network.edges.mineLead.geometry.length - 110;
  const sw = s.network.switches.find((sw) => sw.id === 'W11')!;
  expect(sw.hand).toBe(true);
  expect(
    s.network.interlockings.every((box) => !box.switchIds.includes(sw.id)),
  ).toBe(true);
  expect(
    wireRuns(s.network).some(
      (run) => run.kind === 'switch' && run.id === sw.id,
    ),
  ).toBe(false);
  const drive = {
    type: 'driveTo' as const,
    consistId: c.id,
    edgeId: 'mineSiding',
    distance: 150,
  };
  applyCommand(s, drive);
  expect(c.journey).toBeUndefined();
  expect(s.reservations).toHaveLength(0);
  expect(sw.active).toBe('mine');
  applyCommand(s, { type: 'switch', switchId: sw.id });
  applyCommand(s, drive);
  expect(c.journey?.edgeId).toBe('mineSiding');
  expect(s.reservations[0].switches).toContainEqual(
    expect.objectContaining({ switchId: sw.id, branch: 'mineSiding' }),
  );
  applyCommand(s, { type: 'switch', switchId: sw.id });
  expect(sw.active).toBe('mineSiding');
  expect(s.events.at(-1)?.kind).toBe('warning');
});

it.each(['direct', 'plan', 'plan with detach'])(
  'keeps the T3 coupled before W11 on the way to mineSiding (%s)',
  (mode) => {
    const s = createWorld();
    s.interlockingMode = 'manual';
    const c = s.consists[0];
    const wagons = [...s.consists[1].vehicleIds];
    s.consists.splice(1, 1);
    c.vehicleIds = [...wagons, 'lok-01'];
    const ids = [...c.vehicleIds];
    c.path = [{ edgeId: 'mineLead', direction: 1 }];
    c.head = s.network.edges.mineLead.geometry.length - 110;
    applyCommand(s, { type: 'switch', switchId: 'W11' });
    expect(s.network.switches.find((sw) => sw.id === 'W11')?.active).toBe(
      'mineSiding',
    );
    const goal = { edgeId: 'mineSiding', distance: 150 };
    const drive = () => {
      for (const command of routeCommands(s, c.id, { kind: 'track', ...goal }))
        applyCommand(s, command);
    };
    const start = () =>
      applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    if (mode === 'direct') drive();
    else {
      applyCommand(s, {
        type: 'planShunting',
        locomotiveId: 'lok-01',
        steps: [
          { kind: 'drive', ...goal, label: 'Abstellgleis' },
          ...(mode === 'plan with detach'
            ? [
                {
                  kind: 'detach' as const,
                  wagonIds: wagons,
                  label: 'Abstellen',
                },
              ]
            : []),
        ],
      });
      start();
    }
    for (let i = 0; i < 2000; i++) tick(s);
    expect(locate(s.network, c.path, c.head).edgeId).toBe('mineLead');
    expect(c.head).toBeGreaterThan(
      s.network.edges.mineLead.geometry.length - 110,
    );
    expect(c.vehicleIds).toEqual(ids);
    expect(c.uncoupling).toBeUndefined();
    if (mode !== 'direct')
      expect(s.shunting[0]).toMatchObject({ status: 'paused', current: 0 });
    if (mode === 'direct') drive();
    else start();
    for (
      let i = 0;
      i < 3000 && !c.uncoupling && c.vehicleIds.length === ids.length;
      i++
    )
      tick(s);
    const tip = locate(s.network, c.path, c.head);
    expect(tip.edgeId).toBe(goal.edgeId);
    expect(tip.distance).toBeCloseTo(goal.distance);
    if (mode === 'plan with detach')
      expect(c.uncoupling || c.vehicleIds.length < ids.length).toBeTruthy();
    else expect(c.vehicleIds).toEqual(ids);
  },
);
