import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { districtPreview } from '../../src/test-levels/regional-freight';
import { FreightPreview } from '../../src/ui/dev/FreightPreview';
import { renderWithGame } from './harness';

afterEach(cleanup);

it('zeigt Wagenliste, Ziele und Zusatzleistung bei Kohlemangel', () => {
  const { home } = districtPreview(true);
  const { commands } = renderWithGame(
    (ctx) => <FreightPreview ctx={ctx} />,
    home.state,
    null,
  );
  expect(screen.getByText('Dg 6112 · Kohleganzzug')).toBeTruthy();
  fireEvent.click(screen.getByText(/Wagenliste · Sächsische/));
  const table = within(
    screen.getByRole('table', { name: 'Wagenliste Dg 6101' }),
  );
  expect(table.getAllByRole('row')).toHaveLength(26);
  expect(table.getAllByText('Schnittholz')).toHaveLength(3);
  fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }));
  expect(commands.at(-1)).toEqual({ type: 'pause' });
});

it('bietet die Holzfahrt im selben Bezirk wie die gebündelten Übergaben an', () => {
  const { home } = districtPreview();
  const { commands } = renderWithGame(
    (ctx) => <FreightPreview ctx={ctx} />,
    home.state,
    null,
  );
  expect(screen.getByText('Übergaben ab Westhafen · 3 Fahrten')).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: 'Holz nach Westhafen anbieten' }),
  );
  expect(commands.at(-1)).toEqual({ type: 'regionalFreight', action: 'send' });
});
