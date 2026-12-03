import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';

function panel() {
  return screen.getByTestId('shunting-panel');
}

function addStep(kind: string, target: string | RegExp) {
  const scope = within(panel());
  const kindSelect = scope.getByLabelText('Schrittart') as HTMLSelectElement;
  const kindOption = [...kindSelect.options].find((o) => o.text === kind)!;
  fireEvent.change(kindSelect, { target: { value: kindOption.value } });
  const select = scope.getByLabelText('Ziel des Schritts') as HTMLSelectElement;
  const option = [...select.options].find((o) =>
    typeof target === 'string' ? o.text === target : target.test(o.text),
  )!;
  fireEvent.change(select, { target: { value: option.value } });
  fireEvent.click(scope.getByRole('button', { name: 'Hinzufügen' }));
}

function summary() {
  return panel().querySelector('summary')?.textContent;
}

describe('Rangierauftrag im Lokinspektor', () => {
  it('plans, reorders, starts, pauses and cancels a chain for the T3', () => {
    const game = renderShell();
    addStep('Fahren zu', 'Ladezone Schotterwerk');
    addStep('Wagen ankuppeln', /Om 41201/);
    addStep('Wagen abstellen', /Om 41201/);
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
    expect(items[1]).toBe('Fahren zu Ladezone Schotterwerk');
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
});
