import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/react';
import { renderShell } from './harness';

const HIDDEN = ['Beschleunigung', 'Bremsweg', 'Gesamtmasse'];

function details() {
  return document.querySelector<HTMLElement>('.vehicle-details')!;
}

function buttonIn(name: string) {
  return within(details()).queryByRole('button', { name });
}

describe('Fahrzeuginspektor', () => {
  it('omits acceleration, braking distance, total mass and wagon driving controls', () => {
    const game = renderShell();
    expect(document.querySelector('.panel-heading')).toBeNull();
    expect(document.querySelector('.panel-footer')).toBeNull();
    expect(document.querySelector('.vehicle-details .quiet-note')).toBeNull();
    expect(document.querySelector('.vehicle-title .type-pill')).toBeNull();
    expect(
      document.querySelector('.inspector .vehicle-preview > span'),
    ).toBeNull();
    expect(details().textContent).not.toContain(
      'Gleissperrsignale geben den gesicherten Rangierweg frei',
    );
    for (const text of HIDDEN)
      expect(details().textContent).not.toContain(text);
    expect(details().querySelector('.consist-heading')).toBeNull();
    expect(details().querySelector('.consist-list')).toBeNull();
    expect(details().textContent).toContain('Geschwindigkeit');
    expect(
      within(details())
        .getByRole('meter', { name: 'Sandvorrat' })
        .getAttribute('value'),
    ).toBe('50');
    expect(details().querySelectorAll('.order-status')).toHaveLength(1);
    expect(details().querySelector('.order-status')).toBe(
      within(details()).getByTestId('journey-target'),
    );
    expect(details().textContent).toContain('FAHRAUFTRAG');
    expect(buttonIn('Fahrziel setzen')).not.toBeNull();
    game.select({ kind: 'vehicle', id: 'wagen-01' });
    for (const text of HIDDEN)
      expect(details().textContent).not.toContain(text);
    expect(details().textContent).toContain('Ladung');
    expect(details().textContent).toContain('Standort');
    expect(details().textContent).not.toContain('FAHRAUFTRAG');
    expect(details().querySelector('.order-status')).toBeNull();
    for (const name of [
      'Fahrziel setzen',
      'Richtung wechseln',
      'Fahrauftrag abbrechen',
    ])
      expect(buttonIn(name)).toBeNull();
    expect(within(details()).queryByTestId('reservation-status')).toBeNull();
    for (const name of ['Ankuppeln', 'Abkuppeln'])
      expect(buttonIn(name)).toBeNull();
    const entry = details().querySelector('.consist-list button.selected')!;
    const name = entry.querySelector('.consist-entry-name')!.textContent ?? '';
    expect(name).toMatch(/^\S+ \d+$/);
    expect(document.querySelector('.vehicle-title p')?.textContent).toContain(
      name,
    );
    expect(entry.textContent).not.toContain('Wagen 0');
    const group = game.latest.state.consists.find((c) =>
      c.vehicleIds.includes('wagen-01'),
    )!;
    game.send({ type: 'split', consistId: group.id, after: 1 });
    expect(details().querySelector('.consist-list')).toBeNull();
    game.select({ kind: 'vehicle', id: 'lok-01' });
    expect(details().textContent).toContain('FAHRAUFTRAG');
    for (const name of ['Ankuppeln', 'Abkuppeln'])
      expect(buttonIn(name)).toBeNull();
    expect(buttonIn('Richtung wechseln')).toBeNull();
    expect(within(details()).queryByTestId('reservation-status')).toBeNull();
    expect(
      within(details()).queryByRole('region', { name: 'Übergabe' }),
    ).toBeNull();
  });
});
