import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { returnState } from '../../src/test-levels/levels/e2e-rueckfahrt';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehiclesAt } from '../../src/simulation/neighbour-stock';
import { returnFormation } from '../../src/simulation/transfer-formation';
import { openNeighbour, renderShell } from './harness';

it('prüft die geplante Reihung und meldet nur den ausdrücklich bestätigten Zug an', () => {
  const state = returnState();
  const game = renderShell(state);
  const loaded = vehiclesAt(state, 'lindenau')
    .filter((v) => v.load > 1e-6 && v.kind !== 'locomotive')
    .map((v) => v.id);
  const tile = openNeighbour('Lindenau').querySelector('.freight-request')!;
  fireEvent.click(
    within(tile as HTMLElement).getByRole('button', {
      name: /(öffnen|Rückfahrt planen)$/,
    }),
  );
  const form = within(screen.getByRole('form', { name: /^Rückfahrt/ }));
  const preview = screen.getByRole('group', { name: 'Fahrzeuge ab Lok' });
  expect(
    screen.getByRole('heading', { name: 'Übergabe · Üb 45003 in Lindenau' }),
  ).toBeDefined();
  expect(form.queryByText('Zugbildung nach Falkenried')).toBeNull();
  const commands = game.commands.length;
  const before = structuredClone(game.latest.state);
  fireEvent.click(form.getByRole('checkbox', { name: /^Pwg 4021/ }));
  const warning = /Pwg unmittelbar hinter Lok/;
  expect(form.getByText(warning)).toBeDefined();
  const front = within(preview).getByRole('button', {
    name: 'Pwg 4021 nach vorn',
  });
  expect(front.getAttribute('type')).toBe('button');
  loaded.forEach(() => fireEvent.click(front));
  expect(form.queryByText(warning)).toBeNull();
  const rows = preview.querySelectorAll('.return-card');
  expect(rows[0].textContent).toContain('Pwg 4021');
  const dataTransfer = { setData() {} };
  fireEvent.dragStart(rows[2], { dataTransfer });
  fireEvent.dragOver(rows[1], { dataTransfer });
  fireEvent.drop(rows[1], { dataTransfer });
  const ids = ['formation-pwg', loaded[1], loaded[0], ...loaded.slice(2)];
  const numbers = ids.map((id) => state.vehicles[id].number);
  expect(
    Array.from(
      preview.querySelectorAll(
        '.transfer-portrait > span, .return-card-drag > span',
      ),
      (n) => n.textContent,
    ),
  ).toEqual([state.vehicles['lok-01'].number, ...numbers]);
  expect(game.commands).toHaveLength(commands);
  expect(game.latest.state).toEqual(before);
  fireEvent.click(
    within(preview).getByRole('checkbox', { name: 'Bremser auf Pwg 4021' }),
  );
  const brake = within(preview).getByRole('checkbox', {
    name: 'Bremser auf Pwg 4021',
  }) as HTMLInputElement;
  expect(brake.checked).toBe(true);
  const report = returnFormation(state, state.transfers.trips[0], ids, [
    'formation-pwg',
  ]);
  fireEvent.click(
    form.getByRole('button', { name: /^Rückfahrt nach Falkenried anmelden/ }),
  );
  expect(game.commands.slice(commands)).toEqual([
    {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: ids,
      formation: {
        key: report.key,
        brakemen: ['formation-pwg'],
        acceptViolations: report.fine > 0,
      },
    },
  ]);
  expect(game.latest.state.transfers.trips[0].phase).toBe('returning');
});

it('entfernt mit dem Wagen auch dessen Bremser und lässt die Ladung am Bahnhof', () => {
  const state = returnState();
  const timber = vehiclesAt(state, 'lindenau').find(
    (v) =>
      v.cargo === 'Rundholz' && v.load > 0 && brakeEquipment(v).handWeight > 0,
  )!;
  const game = renderShell(state);
  const tile = openNeighbour('Lindenau').querySelector('.freight-request')!;
  fireEvent.click(
    within(tile as HTMLElement).getByRole('button', {
      name: /(öffnen|Rückfahrt planen)$/,
    }),
  );
  const commands = game.commands.length;
  const preview = within(
    screen.getByRole('group', { name: 'Fahrzeuge ab Lok' }),
  );
  const form = within(screen.getByRole('form', { name: /^Rückfahrt/ }));
  const name = 'Bremser auf ' + timber.number;
  fireEvent.click(preview.getByRole('checkbox', { name }));
  expect(
    (preview.getByRole('checkbox', { name }) as HTMLInputElement).checked,
  ).toBe(true);
  fireEvent.click(
    preview.getByRole('button', {
      name: timber.number + ' aus der Rückfahrt nehmen',
    }),
  );
  expect(preview.queryByRole('checkbox', { name })).toBeNull();
  expect(form.getByText('0 Bremser eingeteilt')).toBeDefined();
  const wagon = form.getByRole('checkbox', {
    name: (label) =>
      label.startsWith(timber.number + ' ') && label.includes('Rundholz'),
  }) as HTMLInputElement;
  expect(wagon.checked).toBe(false);
  fireEvent.click(wagon);
  expect(
    (preview.getByRole('checkbox', { name }) as HTMLInputElement).checked,
  ).toBe(false);
  expect(game.commands).toHaveLength(commands);
});
