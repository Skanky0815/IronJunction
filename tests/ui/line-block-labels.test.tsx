import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { stationLevels } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { LineBlockApparatus } from '../../src/ui/interlocking/LineBlockApparatus';

function plates(id: (typeof stationLevels)[number]['id'], boxId: string) {
  const state = startStation(id, false);
  const box = state.network.interlockings.find((b) => b.id === boxId)!;
  const view = render(
    <LineBlockApparatus
      state={state}
      box={box}
      command={() => {}}
      onBlockHover={() => {}}
    />,
  );
  const fields = view.container.querySelectorAll('.block-apparatus-field');
  const labels = Array.from(
    fields,
    (f) => f.querySelector('.block-apparatus-plate')!.lastChild!.textContent,
  );
  view.unmount();
  return labels;
}

it('nennt im Blockapparat das Streckengleis', () => {
  expect(plates('westhafen', 'Aw')).toEqual(['Großstadt P1', 'Großstadt P2']);
  expect(plates('westhafen', 'Ao')).toEqual([
    'Rosenburg P1',
    'Rosenburg P2',
    'Falkenried',
  ]);
  expect(plates('falkenried', 'Fo')).toEqual(['Lindenau']);
});

it('stapelt Streckengleise und zeigt eine Kurbel je Kasten', () => {
  const state = startStation('westhafen', false);
  const box = state.network.interlockings.find((b) => b.id === 'Ao')!;
  const { container } = render(
    <LineBlockApparatus
      state={state}
      box={box}
      command={() => {}}
      onBlockHover={() => {}}
    />,
  );
  const stacks = container.querySelectorAll('.line-block-tracks');
  expect(Array.from(stacks, (s) => s.children.length)).toEqual([2, 1]);
  expect(container.querySelectorAll('.form-a-crank')).toHaveLength(1);
});

it('beschriftet in keinem Stellwerk zwei Blockfelder gleich', () => {
  for (const { id } of stationLevels)
    for (const box of startStation(id, false).network.interlockings) {
      const labels = plates(id, box.id);
      expect(new Set(labels).size, `${id} ${box.id}`).toBe(labels.length);
    }
});
