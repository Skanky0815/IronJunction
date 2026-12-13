import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { sandOffset, sandSite } from '../../src/simulation/sand-service';

it('cancels the sand delivery before any stock or money changes', () => {
  const s = createWorld(),
    c = s.consists[0],
    v = s.vehicles['lok-01'];
  const site = sandSite(s.network)!;
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = site.distance - sandOffset(s.network, v, site, 1)! + v.length / 2;
  const { send, run, latest } = renderShell(s, v.id);
  send({ type: 'driveToSand', vehicleId: v.id, craneId: site.id });
  run(10);
  fireEvent.click(screen.getByRole('button', { name: /Besandung abbrechen/ }));
  run(25);
  expect(latest.state.consists[0].service).toBeUndefined();
  expect(latest.state.workshop.sand).toBe(s.workshop.sand);
  expect(latest.state.ledger.totals.Sand).toBe(0);
  expect(latest.state.vehicles[v.id].sand).toBe(50);
});
