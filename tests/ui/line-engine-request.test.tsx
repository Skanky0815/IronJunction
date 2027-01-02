import { expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { districtReturnPreview } from '../../src/test-levels/levels/region-uebergabe';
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

it('lässt am Pwg die G 8 aus dem Ringlokschuppen anfordern', () => {
  const s = districtReturnPreview(false);
  const wagon = s.consists.find((c) => c.id === 'rueckfahrt')!.vehicleIds[0];
  const game = renderShell(s, wagon);
  const select = screen.getByRole<HTMLSelectElement>('combobox', {
    name: 'Übergabelok',
  });
  expect([...select.options].map((o) => o.textContent)).toEqual([
    expect.stringMatching(/T 9.3.*Stand 3/),
    expect.stringMatching(/G 8 .*Stand 1/),
    expect.stringMatching(/G 5.4.*Stand 2/),
    expect.stringMatching(/G 10.*Stand 4/),
  ]);
  fireEvent.change(select, { target: { value: 'streckenlok-2' } });
  fireEvent.click(handOver());
  expect(game.latest.state.transfers.lineEngines!.jobs[0]).toMatchObject({
    locomotiveId: 'streckenlok-2',
    phase: 'leavingShed',
  });
  expect(
    screen.getByText(/G 8 .*rückt über die Drehscheibe aus/),
  ).toBeDefined();
});
