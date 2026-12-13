import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import type { MapPick } from '../../src/rendering/world-view-types';
import { renderShell } from './harness';

function panel() {
  return screen.getByTestId('shunting-panel');
}

function pick(game: ReturnType<typeof renderShell>, target: MapPick) {
  act(() => game.latest.ctx!.ui.nav.picker!.pick(target));
}

function detach(target: RegExp) {
  const select = within(panel()).getByLabelText(
    'Wagen abstellen',
  ) as HTMLSelectElement;
  const option = [...select.options].find((o) => target.test(o.text))!;
  fireEvent.change(select, { target: { value: option.value } });
  fireEvent.click(
    within(panel()).getByRole('button', { name: 'Abstellen hinzufügen' }),
  );
}

function summary() {
  return panel().querySelector('summary')?.textContent;
}

describe('Rangierauftrag im Lokinspektor', () => {
  it('plans, reorders, starts, pauses and cancels a chain for the T3', () => {
    const game = renderShell();
    fireEvent.click(
      within(panel()).getByRole('button', { name: 'Auf der Karte wählen' }),
    );
    expect(game.latest.ctx!.ui.nav.mode).toBe('pick');
    pick(game, { kind: 'track', edgeId: 'mine', distance: 150 });
    pick(game, { kind: 'vehicle', id: 'wagen-01' });
    detach(/Om 41201/);
    const steps = within(panel()).getByRole('list', {
      name: 'Geplante Schritte',
    });
    expect(within(steps).getAllByRole('listitem')).toHaveLength(3);
    fireEvent.click(
      within(panel()).getByRole('button', { name: /^Ankuppeln .* nach oben$/ }),
    );
    expect(within(steps).getAllByRole('listitem')[0].textContent).toContain(
      'Ankuppeln',
    );
    fireEvent.click(
      within(panel()).getByRole('button', { name: 'Auftrag übernehmen' }),
    );
    expect(summary()).toBe('Rangierauftrag · bereit');
    const plan = within(panel()).getByRole('list', {
      name: 'Schritte des Rangierauftrags',
    });
    const items = within(plan)
      .getAllByRole('listitem')
      .map((li) => li.textContent);
    expect(items[0]).toMatch(/^Ankuppeln Om 41201/);
    expect(items[1]).toMatch(/^Fahren zu .* 150 m$/);
    expect(items[2]).toMatch(/^Abstellen Om 41201/);
    fireEvent.click(
      within(panel()).getByRole('button', { name: 'Auftrag starten' }),
    );
    expect(summary()).toBe('Rangierauftrag · läuft');
    game.run(5);
    expect(game.latest.state.consists[0].journey).toBeDefined();
    fireEvent.click(within(panel()).getByRole('button', { name: 'Anhalten' }));
    expect(summary()).toBe('Rangierauftrag · angehalten');
    expect(game.latest.state.consists[0].stopReason).toBe('manual');
    fireEvent.click(within(panel()).getByRole('button', { name: 'Abbrechen' }));
    expect(summary()).toBe('Rangierauftrag · abgebrochen');
    expect(
      within(panel()).getByRole('button', { name: 'Neuer Auftrag' }),
    ).toBeTruthy();
  });

  it('startet beim Öffnen ohne Auftrag sofort die Kartenwahl und verlinkt das Handbuch', () => {
    const game = renderShell();
    const details = panel() as HTMLDetailsElement;
    act(() => {
      details.open = true;
      details.dispatchEvent(new Event('toggle'));
    });
    expect(game.latest.ctx!.ui.nav.mode).toBe('pick');
    expect(
      within(panel()).getByRole('button', { name: 'Kartenwahl beenden' }),
    ).toBeTruthy();
    fireEvent.click(
      within(panel()).getByRole('button', {
        name: 'Rangieraufträge im Handbuch',
      }),
    );
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    const section = book.querySelector(
      '#rangierauftraege',
    ) as HTMLDetailsElement;
    expect(section.open).toBe(true);
  });

  it('schließt den Lokinspektor über den Kopf', () => {
    const game = renderShell();
    fireEvent.click(
      screen.getByRole('button', { name: 'Inspektor schließen' }),
    );
    expect(game.latest.ctx!.ui.nav.selection).toBeNull();
    expect(screen.queryByTestId('shunting-panel')).toBeNull();
  });
});

it('offers a dispatch proposal before starting the locomotive', () => {
  const game = renderShell();
  fireEvent.click(
    within(panel()).getByRole('button', { name: 'Zustellung planen' }),
  );
  expect(summary()).toBe('Rangierauftrag · bereit');
  expect(game.latest.state.consists[0].journey).toBeUndefined();
  expect(within(panel()).getByText(/Ankuppeln 3 Wagen/)).toBeTruthy();
  fireEvent.click(
    within(panel()).getByRole('button', { name: 'Auftrag starten' }),
  );
  expect(summary()).toBe('Rangierauftrag · läuft');
});
