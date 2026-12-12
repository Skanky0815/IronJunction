import { describe, expect, it } from 'vitest';
import { act, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { industryGreeting } from '../../src/ui/economy/industry-greeting';
import { storeState } from '../../src/simulation/economy-state';

describe('Begrüßung im Betriebsdialog', () => {
  it('lets the responsible person greet with portrait and current situation', () => {
    const game = renderShell();
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('saw'));
    const greeting = screen.getByTestId('industry-greeting');
    expect(greeting.textContent).toContain('Willi Böttcher · Sägewerksmeister');
    expect(within(greeting).getByRole('img', { name: 'Willi Böttcher' }));
  });

  it('follows the facts and the chosen dialect', () => {
    const s = createWorld();
    s.time = 23 * 3600;
    expect(industryGreeting(s, 'mine', 'standard')?.text).toContain(
      'Verladung erst wieder',
    );
    s.time = 10 * 3600;
    storeState(s, 'bw', 'Kohle')!.amount = 2;
    s.economy.transports = s.economy.transports.filter((t) => t.to !== 'bw');
    expect(industryGreeting(s, 'bw', 'falkenried')).toEqual({
      person: 'maenne-schulze',
      text: 'Morjen. Der Bansen wird leer. Bestell ma Kohle, sonst hungern mir de Loks.',
    });
    expect(industryGreeting(s, 'bw', 'standard')?.text).toBe(
      'Morgen. Der Bansen wird leer. Bestell Kohle, bevor die Loks hungern.',
    );
  });
});
