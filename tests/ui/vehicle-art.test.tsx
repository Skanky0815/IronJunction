import { describe, expect, it } from 'vitest';
import { renderShell } from './harness';

describe('Fahrzeugportrait', () => {
  it('shows the side portrait of a selected wagon', () => {
    const game = renderShell();
    game.select({ kind: 'vehicle', id: 'wagen-01' });
    const image = document.querySelector('.vehicle-side-image');
    expect(image?.getAttribute('src')).toMatch(/open-side/);
  });
});
