import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { RegionalPreview } from '../../src/ui/dev/RegionalPreview';
import { startExpressRegion } from '../../src/simulation/regional-express';

afterEach(cleanup);

it('zeigt den Zielbezirk erst nach der virtuellen Weiterfahrt als erreicht', () => {
  const { train } = startExpressRegion('east', true);
  train.section = 8;
  const view = render(<RegionalPreview train={train} />);
  expect(screen.getByText(/Halt in Oststadt/)).toBeTruthy();
  train.section = 9;
  view.rerender(<RegionalPreview train={train} />);
  expect(screen.getByText(/Oststadt → Ostheide/)).toBeTruthy();
  train.section = 10;
  view.rerender(<RegionalPreview train={train} />);
  expect(screen.getByText(/Angekommen in Ostheide/)).toBeTruthy();
});

it.each([
  ['east', 'Oststadt', '18:49:35'],
  ['west', 'Großstadt', '09:50:35'],
] as const)(
  'zeigt Soll und Ist am äußeren Ziel (%s)',
  (direction, destination, planned) => {
    const { train } = startExpressRegion(direction);
    const end = train.calls[3];
    const view = render(<RegionalPreview train={train} />);
    const row = () =>
      within(screen.getByRole('row', { name: new RegExp(destination) }));
    expect(row().getByText(planned)).toBeTruthy();
    expect(row().getByText('—')).toBeTruthy();
    train.section = 6;
    end.arrived = end.arrival! + 321;
    view.rerender(<RegionalPreview train={train} />);
    expect(row().getByText(planned)).toBeTruthy();
    expect(row().getByText('+5:21')).toBeTruthy();
    expect(
      screen.getByText(new RegExp('Angekommen in ' + destination)),
    ).toBeTruthy();
  },
);
