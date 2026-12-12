import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { GML_GEOMETRY as G } from '../../src/shared/gml-geometry';
afterEach(cleanup);
it.each([false, true])(
  'shows the Gml catalogue and purchase option for cab=%s',
  (cab) => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
    const scope = within(
      screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }),
    );
    fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Güter' }));
    const buttons = scope.getAllByRole('button', { name: /Gml/ });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    fireEvent.click(
      scope.getByRole('radio', {
        name: cab ? 'mit Bremserhaus' : 'ohne Bremserhaus',
      }),
    );
    expect(scope.getByRole('article').textContent).toContain(
      cab ? '7.300 M' : '6.900 M',
    );
    expect(
      scope.getByRole('img', {
        name: 'Seitenansicht: ' + (cab ? G.cabModel : G.model),
      }),
    ).toBeTruthy();
  },
);
