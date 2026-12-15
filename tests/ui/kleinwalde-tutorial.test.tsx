import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { Albrecht } from '../../src/ui/tutorial/Albrecht';
import { renderWithGame, Shell } from './harness';

it('erklärt die Bedienung und überlässt die Einfahrt dem Spieler', () => {
  const game = renderWithGame(
    (ctx) => (
      <>
        <Shell ctx={ctx} />
        <Albrecht ctx={ctx} />
      </>
    ),
    kleinwalde(),
    null,
  );
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  const lesson = () =>
    within(screen.getByLabelText('Tutorial mit Albrecht von Hagen'));
  expect(lesson().getByText(/Mausrad/)).toBeTruthy();
  click('Stellwerk Kwf');
  expect(lesson().getByText(/Hebelbank/)).toBeTruthy();
  expect(game.commands).toHaveLength(0);
  click('Fahrstraße ab A sperren');
  expect(lesson().queryByRole('button', { name: 'A auf Fahrt' })).toBeNull();
  click('Signalhebel A umlegen');
  click('Zur T 11');
  expect(lesson().getByText(/Fahrziel setzen/)).toBeTruthy();
  click('Fahrziel setzen');
  expect(lesson().getByText(/Halteplatz/)).toBeTruthy();
  click('Ziel zeigen');
  expect(game.commands.map((c) => c.type)).toEqual([
    'lockDetectedRoute',
    'signal',
  ]);
  game.send({
    type: 'driveTo',
    consistId: game.latest.state.consists[0].id,
    edgeId: 'platform',
    distance: 136,
  });
  expect(lesson().getByText(/Die Uhr steht/)).toBeTruthy();
  click('Simulation fortsetzen');
  game.run(140);
  expect(lesson().getByText(/Fahrstraße auflösen/)).toBeTruthy();
});
