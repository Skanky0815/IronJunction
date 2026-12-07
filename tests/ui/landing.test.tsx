import { afterEach, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { LandingPage } from '../../src/ui/landing/LandingPage';

vi.mock('../../src/ui/landing/FleetPortrait', () => ({
  FleetPortrait: ({ vehicle }: { vehicle: { model: string } }) => (
    <span role="img" aria-label={vehicle.model} />
  ),
}));
vi.mock('../../src/ui/landing/SawmillPicture', () => ({
  SawmillPicture: () => <span>Sägewerkansicht</span>,
}));
afterEach(cleanup);

it('kennzeichnet den Entwicklungsstand und führt von allen Spielaufrufen zum Spieleinstieg', () => {
  render(<LandingPage />);
  expect(screen.getByLabelText('Entwicklungsstand').textContent).toContain(
    'In Entwicklung · Spielbarer Prototyp',
  );
  const links = screen.getAllByRole('link', {
    name: /^(Jetzt spielen|Spielen)$/,
  });
  expect(links).toHaveLength(3);
  for (const link of links)
    expect(link.getAttribute('href')).toBe('./spiel.html');
});

it('wechselt Signalbilder unabhängig für Zugfahrt und Rangierfreigabe', () => {
  render(<LandingPage />);
  const main = screen.getByRole('group', {
    name: 'Signalstellung · Hauptsignal',
  });
  fireEvent.click(within(main).getByRole('button', { name: 'Langsamfahrt' }));
  expect(
    screen.getByRole('img', { name: 'Hauptsignal · Hp 2 · Langsamfahrt' }),
  ).toBeTruthy();
  const ground = screen.getByRole('group', {
    name: 'Signalstellung · Gleissperrsignal',
  });
  fireEvent.click(within(ground).getByRole('button', { name: 'Freigeben' }));
  expect(
    screen.getByRole('img', {
      name: 'Gleissperrsignal · Fahrverbot aufgehoben',
    }),
  ).toBeTruthy();
  expect(
    within(main)
      .getByRole('button', { name: 'Langsamfahrt' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
});

it('zeigt Wagenfamilien mit umschaltbaren gemeinsamen Fahrzeugmodellen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const variants = screen.getAllByRole('combobox')[0];
  const options = within(variants).getAllByRole(
    'option',
  ) as HTMLOptionElement[];
  const card = within(variants.closest('article')!);
  const previousModel = card.getByRole('img').getAttribute('aria-label');
  fireEvent.change(variants, { target: { value: options[1].value } });
  expect(card.getByRole('img').getAttribute('aria-label')).not.toBe(
    previousModel,
  );
  expect(screen.queryByRole('heading', { name: 'G 8.1' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  expect(screen.getByRole('heading', { name: 'Pwg' })).toBeTruthy();
  for (const name of ['Ommk', 'Otmmk', 'SSml'])
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  expect(screen.queryByRole('combobox')).toBeNull();
});
