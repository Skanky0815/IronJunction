import { expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { createWorld } from '../../src/simulation/world';
import { COAL, ENGINE, VAN, readyTrain } from '../helpers/distribution-yard';
import { renderShell } from './harness';

const handOver = () =>
  screen.getByRole<HTMLButtonElement>('button', {
    name: /An Streckenlok übergeben/,
  });

it('übergibt den gewählten Zug an die Streckenlok und zeigt danach ihren Stand', () => {
  const game = renderShell(readyTrain(), VAN);
  const destination = screen.getByLabelText<HTMLSelectElement>('Zielbahnhof');
  expect(destination.value).toBe('falkenried');
  expect(handOver().disabled).toBe(false);
  fireEvent.click(handOver());
  expect(game.latest.state.transfers.lineEngines!.jobs[0]).toMatchObject({
    locomotiveId: ENGINE,
    neighbourId: 'falkenried',
    phase: 'coupling',
  });
  expect(
    screen.getByText(/Die Streckenlok setzt sich vor den Zug\./),
  ).toBeDefined();
  expect(
    screen.queryByRole('button', { name: /An Streckenlok übergeben/ }),
  ).toBeNull();
});

it('sperrt den Knopf und nennt den Grund, solange der Zug nicht passt', () => {
  renderShell(readyTrain({ wagonIds: [...COAL, VAN] }), VAN);
  expect(handOver().disabled).toBe(true);
  expect(
    screen.getByText(
      'Den Pwg an das Zugende stellen, an dem die Streckenlok ansetzt.',
    ),
  ).toBeDefined();
});

it('erscheint nicht in Bahnhöfen ohne Streckenlok', () => {
  renderShell(createWorld(), 'wagen-01');
  expect(
    screen.queryByRole('button', { name: /An Streckenlok übergeben/ }),
  ).toBeNull();
});
