import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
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
    for (const text of HIDDEN)
      expect(details().textContent).not.toContain(text);
    expect(details().textContent).toContain('Geschwindigkeit');
    expect(details().textContent).toContain('FAHRAUFTRAG');
    expect(buttonIn('Fahrziel setzen')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Fahrzeuge 7' }));
    fireEvent.click(document.querySelector('button:has(.fleet-icon.wagon)')!);
    for (const text of HIDDEN)
      expect(details().textContent).not.toContain(text);
    expect(details().textContent).toContain('Ladung');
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
      expect(buttonIn(name)).not.toBeNull();
    const entry = details().querySelector('.consist-list button.selected')!;
    const name = entry.querySelector('.consist-entry-name')!.textContent ?? '';
    expect(name).toMatch(/^\S+ \d+$/);
    expect(document.querySelector('.vehicle-title p')?.textContent).toContain(
      name,
    );
    expect(entry.textContent).not.toContain('Wagen 0');
    game.select({ kind: 'vehicle', id: 'lok-01' });
    expect(details().textContent).toContain('FAHRAUFTRAG');
    for (const name of ['Richtung wechseln', 'Ankuppeln', 'Abkuppeln'])
      expect(buttonIn(name)).not.toBeNull();
    expect(within(details()).getByTestId('reservation-status')).toBeTruthy();
  });
});
