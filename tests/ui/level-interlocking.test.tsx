import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderShell } from './harness';
import { startStation } from '../../src/simulation/district';

it.each([
  ['kleinwalde', 'Kwf', ['1', 'Lindenau']],
  ['westhafen', 'Gw', ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'Hafen', 'Bw']],
  ['westhafen', 'Wo', ['Reinigung', 'über EKW']],
] as const)(
  'beschriftet die Fahrstraßen von %s im Stellwerk %s',
  (id, box, labels) => {
    const s = startStation(id, false);
    s.interlockingMode = 'manual';
    const game = renderShell(s);
    game.select({ kind: 'interlocking', id: box });
    const panel = screen.getByRole('region', { name: 'Fahrstraße sperren' });
    for (const label of labels) expect(panel.textContent).toContain(label);
  },
);
