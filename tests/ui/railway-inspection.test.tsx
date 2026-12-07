import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { createWorld } from '../../src/simulation/world';
import { radio } from '../../src/simulation/radio';
import { RadioMessage } from '../../src/ui/radio/RadioMessage';
import { categoryOf } from '../../src/ui/radio/radio-view';
import { renderWithGame } from './harness';

it('zeigt den Bahnaufsichtsbeamten mit Abzeichen und ordnet seine Meldung den Warnungen zu', () => {
  const state = createWorld();
  radio(
    state,
    { role: 'inspector', from: 'Beamter der Bahnaufsicht', targets: [] },
    'Bei Üb 45003 fehlt der Pwg hinter der Lok. 100 M Strafe gebucht.',
    'warning',
  );
  const event = state.events.at(-1)!;
  renderWithGame((ctx) => <RadioMessage ctx={ctx} event={event} />, state);
  expect(screen.getByRole('img', { name: 'Bahnaufsicht' })).toBeDefined();
  expect(screen.getByText('Beamter der Bahnaufsicht')).toBeDefined();
  expect(screen.getByText(/100 M Strafe gebucht/)).toBeDefined();
  expect(categoryOf(event)).toBe('warning');
});
