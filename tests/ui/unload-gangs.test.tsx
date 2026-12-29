import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import { renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { sawHead } from '../helpers/saw-zone';
import { tick } from '../../src/simulation/engine';
import { PARKED_CARGO_DELAY } from '../../src/simulation/parked-cargo';

function gangTile() {
  return screen
    .getAllByText('Entladekolonnen')
    .map((label) => label.closest('.kpi-tile')!.textContent)[0];
}

describe('Entladekolonnen im Anschluss-Popup', () => {
  it('shows total, busy, free and waiting wagons at the sawmill', () => {
    const s = loadingWorld();
    const c = s.consists.find((x) => x.vehicleIds.includes('wagen-04'))!;
    c.path = [{ edgeId: 'saw', direction: 1 }];
    c.head = sawHead(s);
    for (let i = 0; i < (PARKED_CARGO_DELAY + 2) * 20; i++) tick(s);
    const game = renderShell(s);
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('saw'));
    expect(gangTile()).toContain('2 im Einsatz · 0 frei');
    expect(gangTile()).toContain('2 Kolonnen · 1 Wagen wartet');
  });

  it('zeigt vor der ersten Verladung die Öffnungszeit', () => {
    const game = renderShell(createWorld());
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('saw'));
    expect(gangTile()).toContain('Ab 09:00 Uhr');
  });

  it('zeigt am Güterschuppen die Wiederöffnung nach der Mittagspause', () => {
    const s = createWorld();
    s.time = 13 * 3600;
    const game = renderShell(s);
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('goodsShed'));
    expect(gangTile()).toContain('Ab 14:00 Uhr');
    expect(screen.getByText('09:00–12:00, 14:00–17:00')).toBeTruthy();
  });

  it('says Feierabend outside the loading hours', () => {
    const s = createWorld();
    s.time = 23 * 3600;
    const game = renderShell(s);
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('goodsShed'));
    expect(gangTile()).toContain('Feierabend');
    expect(gangTile()).toContain('2 Kolonnen');
  });

  it('has no gangs at the quarry, which only loads', () => {
    const game = renderShell();
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('mine'));
    expect(screen.queryByText('Entladekolonnen')).toBeNull();
  });
});
