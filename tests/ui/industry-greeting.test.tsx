import { dialectOf } from '../../src/ui/radio/voice-option';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { westhafen } from '../../src/simulation/westhafen';
import { siteCharacter } from '../../src/simulation/level-voices';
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

  it('zeigt Frieda Noack an der Falkenrieder Freiladerampe', () => {
    const game = renderShell();
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('freeRamp'));
    const greeting = within(screen.getByTestId('industry-greeting'));
    const image = greeting.getByRole('img', { name: 'Frieda Noack' });
    expect(image.getAttribute('src')).toContain('frieda-noack.webp');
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

it('zeigt in Westhafen das Porträt des Fahrdienstleiters von Falkenried', () => {
  const s = startStation('westhafen');
  const game = renderShell(s);
  act(() => game.latest.ctx!.ui.panels.setIndustryDialog('falkenried'));
  const view = screen.getByTestId('industry-greeting');
  expect(view.textContent).toContain('Hermann Seifert · Fdl Falkenried');
  expect(
    within(view)
      .getByRole('img', { name: 'Hermann Seifert' })
      .getAttribute('src'),
  ).toBeTruthy();
});

it('zeigt an jedem Hafenbetrieb die zuständige Person mit Porträt und Wagenhinweis', () => {
  const s = westhafen();
  const game = renderShell(s);
  const people = [
    ['k1', 'Grete Aalbers', 'Eis'],
    ['f1', 'Hein Timm', 'Rungenwagen'],
    ['f2', 'Lotte Wiese', 'Kartoffeln'],
    ['k2', 'Bruno Fast', 'K3'],
    ['l1', 'Johann Bahr', 'Kisten'],
    ['g4', 'Minna Seidel', 'Kühlwagen'],
  ] as const;
  for (const [id, name, word] of people) {
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog(id));
    const view = screen.getByTestId('industry-greeting');
    expect(
      within(view).getByRole('img', { name }).getAttribute('src'),
    ).toBeTruthy();
    expect(view.textContent).toContain(word);
    expect(industryGreeting(s, id, 'standard')?.person).toBe(
      siteCharacter(s, id),
    );
  }
  expect(siteCharacter(s, 'k3')).toBe(siteCharacter(s, 'k2'));
  expect(siteCharacter(s, 'k1a')).toBe(siteCharacter(s, 'k1'));
  expect(siteCharacter(s, 'f1a')).toBe(siteCharacter(s, 'f1'));
});

it('liest Dialekt und Begrüßung aus dem aktiven Level und beachtet die Sprachoption', () => {
  const level = levelData('kleinwalde');
  const voices = level.voices;
  const s = startStation(level.id, false);
  expect(dialectOf(s, true)).toBe('falkenried');
  expect(dialectOf(s, false)).toBe('standard');
  expect(industryGreeting(s, 'kwLogs', 'standard')?.person).toBe(
    'hannes-brink',
  );
  try {
    level.voices = {
      ...voices,
      dialect: 'standard',
      greetings: {
        'hannes-brink': { ok: ['Hallo am Holzplatz', 'Tach am Holzplatz'] },
      },
    };
    expect(dialectOf(s, true)).toBe('standard');
    expect(industryGreeting(s, 'kwLogs', dialectOf(s, true))?.text).toBe(
      'Hallo am Holzplatz',
    );
  } finally {
    level.voices = voices;
  }
});
