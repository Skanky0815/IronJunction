import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { forestPreview } from '../../src/test-levels/forest-connection';
import { ForestPreview } from '../../src/ui/dev/ForestPreview';

afterEach(cleanup);

it('zeigt den Zugnummernwechsel und den Anschluss auf Gleis 2', () => {
  const { view, run } = forestPreview('region-talbahn')!;
  const panel = render(<ForestPreview state={view} />);
  expect(
    screen.getByText('P 803 ab Westhafen · weiter als P 1203'),
  ).toBeTruthy();
  expect(
    screen.getByRole('row', { name: /Westhafen ab 08:45:00/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole('row', { name: /Falkenried ab 09:02:00/ }),
  ).toBeTruthy();
  expect(screen.getByRole('row', { name: /P 1203 · L1 an/ })).toBeTruthy();
  expect(screen.getByRole('row', { name: /P 1402 · L2 ab/ })).toBeTruthy();
  run.feeder.arrived = run.feeder.arrival;
  run.calls[0].departed = run.calls[0].departure;
  panel.rerender(<ForestPreview state={view} />);
  expect(screen.getByText(/Anschluss erreicht/)).toBeTruthy();
});

it('zeigt die verpasste Verbindung auch nach späterer Ankunft', () => {
  const { view, run } = forestPreview('region-waldbahn-verpasst')!;
  run.calls[0].departed = run.feeder.deadline;
  run.feeder.arrived = run.feeder.deadline + 20;
  render(<ForestPreview state={view} />);
  expect(screen.getByText(/Anschluss verpasst/)).toBeTruthy();
  expect(screen.queryByText('Westhafen ab')).toBeNull();
});
