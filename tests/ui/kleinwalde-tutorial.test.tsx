import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { ZoomControls } from '../../src/ui/app/MapOverlays';
import { Albrecht } from '../../src/ui/tutorial/Albrecht';
import { renderWithGame, Shell } from './harness';

it('erklärt die Bedienung und überlässt die Einfahrt dem Spieler', () => {
  const game = renderWithGame(
    (ctx) => (
      <>
        <Shell ctx={ctx} />
        <ZoomControls ctx={ctx} />
        <Albrecht ctx={ctx} />
      </>
    ),
    kleinwalde(),
    null,
  );
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  const highlighted = (name: string) =>
    expect(
      screen
        .getByRole('button', { name })
        .classList.contains('lesson-highlight'),
    ).toBe(true);
  const lesson = () =>
    within(screen.getByLabelText('Tutorial mit Albrecht von Hagen'));
  expect(lesson().getByText(/Mausrad/)).toBeTruthy();
  game.latest.ctx!.controls.current!.zoom = () => {};
  highlighted('Vergrößern');
  click('Vergrößern');
  fireEvent.click(screen.getByRole('button', { name: /Bahnhof$/ }));
  highlighted('Vorsignal Va');
  click('Vorsignal Va');
  expect(lesson().queryByText(/Betriebsmeldungen/)).toBeNull();
  highlighted('Handbuch');
  click('Handbuch');
  click('Handbuch schließen');
  highlighted('2×');
  click('2×');
  expect(lesson().getByText(/Kapitel 2/)).toBeTruthy();
  highlighted('Fahrplan');
  click('Fahrplan');
  const timetable = within(screen.getByRole('dialog', { name: 'Fahrplan' }));
  expect(timetable.getByText('Lindenau → Kleinwalde')).toBeTruthy();
  expect(timetable.getByText('Kleinwalde → Lindenau')).toBeTruthy();
  click('Fahrplan schließen');
  expect(game.latest.state.interlockingMode).toBe('automatic');
  highlighted('Zur T 11');
  click('Zur T 11');
  click('Lokwerte erklären');
  const guide = within(screen.getByLabelText('Albrechts Erklärung'));
  expect(guide.getByText('Fahrt und Zustand')).toBeTruthy();
  expect(
    game.container
      .querySelector('[data-guide-area="locomotive-motion"]')
      ?.classList.contains('lesson-area'),
  ).toBe(true);
  click('Weiter');
  expect(guide.getByText('Vorräte')).toBeTruthy();
  click('Erklärung schließen');
  expect(screen.queryByLabelText('Albrechts Erklärung')).toBeNull();
  expect(lesson().getByText(/Fahrziel setzen/)).toBeTruthy();
  expect(
    lesson().getByText(/Die Zugspitze hält selbstständig an der H-Tafel/),
  ).toBeTruthy();
  highlighted('Fahrziel setzen');
  click('Fahrziel setzen');
  expect(lesson().getByText(/Fahrziel am goldenen Ring/)).toBeTruthy();
  expect(game.container.querySelector('.lesson-marker')?.textContent).toBe(
    'Zur H-Tafel',
  );
  click('Ziel zeigen');
  expect(
    game.commands.filter((c) => c.type !== 'pause').map((c) => c.type),
  ).toEqual(['speed', 'interlockingMode']);
  game.send({
    type: 'driveTo',
    consistId: game.latest.state.consists[0].id,
    edgeId: 'platform',
    distance: 136,
  });
  expect(lesson().getByText(/Die Uhr steht/)).toBeTruthy();
  highlighted('Simulation fortsetzen');
  click('Simulation fortsetzen');
  game.run(180);
  expect(
    lesson().getByText(/Rangierfahrt/, { selector: '.lesson-step' }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Rangierfahrt' }));
  click('Nach Fahrzeug 1 trennen');
  game.run(120);
  expect(lesson().getByText(/Betriebsmeldungen/)).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: /Betriebsmeldungen öffnen/ }),
  );
  expect(screen.queryByText('Keine Meldungen.')).toBeNull();
  expect(
    screen.queryByText('Keine Meldungen in diesen Kategorien.'),
  ).toBeNull();
  click('Protokoll schließen');
  expect(lesson().getByText(/W2 → Ladegleis/)).toBeTruthy();
});
