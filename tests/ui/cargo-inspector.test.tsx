import { describe, expect, it } from 'vitest';
import { sawHead } from '../helpers/saw-zone';
import { screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { createWorld } from '../../src/simulation/world';

describe('Wagenauftrag im Inspektor', () => {
  it('zeigt außerhalb des Zielgleises nur den Transportauftrag', () => {
    const game = renderShell(loadingWorld());
    game.select({ kind: 'vehicle', id: 'wagen-01' });
    const panel = screen.getByRole('region', {
      name: 'Wagenaufträge im Verband',
    });
    expect(panel.querySelectorAll('.cargo-summary')).toHaveLength(1);
    expect(panel.textContent).toContain('3 Wagen für Schotterwerk');
    expect(panel.querySelector('.cargo-wagon-numbers')?.textContent).toContain(
      '01 · Om 41201',
    );
    expect(panel.textContent).toContain('Beladen');
    expect(panel.textContent).toContain('Schotterwerk');
    expect(panel.textContent).toContain('Lindenau');
    expect(panel.textContent).not.toContain('Zustellen');
    expect(panel.querySelector('progress')).toBeNull();
    expect(
      within(panel).queryByRole('button', { name: 'Ladearbeiten starten' }),
    ).toBeNull();
    expect(panel.querySelector('.subtle')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Betriebsart' })).toBeNull();
  });

  it('fasst einen gemischten Verband nach getrennten Transportzielen zusammen', () => {
    const state = loadingWorld();
    const a = state.consists.find((c) => c.vehicleIds.includes('wagen-01'))!;
    const b = state.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
    a.vehicleIds = a.vehicleIds.flatMap((id, i) => [id, b.vehicleIds[i]]);
    state.consists = state.consists.filter((c) => c.id !== b.id);
    renderShell(state, 'wagen-01');
    const panel = screen.getByRole('region', {
      name: 'Wagenaufträge im Verband',
    });
    expect(panel.querySelectorAll('.cargo-summary')).toHaveLength(2);
    expect(panel.textContent).toContain('3 Wagen für Schotterwerk');
    expect(panel.textContent).toContain('3 Wagen für Sägewerk');
    const numbers = panel.querySelectorAll('.cargo-wagon-numbers');
    expect(
      [...numbers[0].querySelectorAll('span')].map((e) =>
        e.textContent?.trim(),
      ),
    ).toEqual(['01 · Om 41201', '03 · Om 41202', '05 · Om 41203']);
    expect(
      [...numbers[1].querySelectorAll('span')].map((e) =>
        e.textContent?.trim(),
      ),
    ).toEqual(['02 · G 41204', '04 · G 41205', '06 · G 41206']);
  });

  it('zeigt Ladefortschritt und Bedienung am Zielgleis', () => {
    renderShell(scenarios.t3WithOpenWagonsAtGravelWorks());
    const panel = screen.getByRole('region', {
      name: 'Wagenaufträge im Verband',
    });
    expect(panel.querySelector('progress')).not.toBeNull();
    expect(
      within(panel).getByRole('button', { name: 'Ladearbeiten starten' }),
    ).toBeTruthy();
  });
});

describe('Ladedetails nach der tatsächlichen Ladezone', () => {
  function sawWagons(head: number) {
    const state = createWorld();
    const c = state.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
    c.path = [{ edgeId: 'saw', direction: 1 }];
    c.head = sawHead(state, head);
    renderShell(state, 'wagen-04');
    return screen.getByRole('region', { name: 'Wagenaufträge im Verband' });
  }

  it('zeigt auf demselben Gleis vor der Zone keine Ladedetails', () => {
    const panel = sawWagons(140);
    expect(panel.querySelector('progress')).toBeNull();
    expect(
      within(panel).queryByRole('button', { name: 'Ladearbeiten starten' }),
    ).toBeNull();
  });

  it('zeigt nur die Wagen, die vollständig in der Zone stehen', () => {
    const panel = sawWagons(110);
    expect(panel.querySelectorAll('progress')).toHaveLength(1);
    expect(
      within(panel).queryByRole('button', { name: 'Ladearbeiten starten' }),
    ).toBeNull();
  });

  it('zeigt alle Ladedetails, wenn der ganze Verband in der Zone steht', () => {
    const panel = sawWagons(15);
    expect(panel.querySelectorAll('progress')).toHaveLength(3);
  });
});
