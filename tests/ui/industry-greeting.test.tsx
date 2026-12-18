import { westhafen } from '../../src/simulation/westhafen';
import { siteCharacter } from '../../src/shared/characters';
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

it('zeigt an jedem Hafenbetrieb die zuständige Person mit Porträt und Wagenhinweis', () => {
  const s = westhafen();
  const game = renderShell(s);
  const people = [
    ['k1', 'Grete Aalbers', 'Eis'],
    ['f1', 'Hein Timm', 'Rungenwagen'],
    ['f2', 'Lotte Wiese', 'Säcke'],
    ['k2', 'Bruno Fast', 'K3'],
    ['l1', 'Johann Bahr', 'Kai'],
    ['g4', 'Minna Seidel', 'Kühlwagen'],
  ] as const;
  for (const [id, name, word] of people) {
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog(id));
    const view = screen.getByTestId('industry-greeting');
    expect(
      within(view).getByRole('img', { name }).getAttribute('src'),
    ).toBeTruthy();
    expect(view.textContent).toContain(word);
    expect(industryGreeting(s, id, 'standard')?.person).toBe(siteCharacter(id));
  }
  expect(siteCharacter('k3')).toBe(siteCharacter('k2'));
  expect(siteCharacter('k1a')).toBe(siteCharacter('k1'));
  expect(siteCharacter('f1a')).toBe(siteCharacter('f1'));
});
