import { WagonNotePanel } from '../../src/ui/transfers/WagonNotePanel';
import { VISIT_ENGINE } from '../../src/simulation/collection-plan';
import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { startRegion } from '../../src/simulation/region-start';
import { levels } from '../../src/test-levels/levels/region-uebergabe';
import { TrafficPanel } from '../../src/ui/app/TrafficPanel';
import { renderWithGame } from './harness';

function openBook(s: ReturnType<typeof startRegion>) {
  const view = renderWithGame((ctx) => <TrafficPanel ctx={ctx} />, s, null);
  fireEvent.click(screen.getByRole('tab', { name: 'Übergabebuch' }));
  return view;
}
it('nennt in Westhafen beide Wege nach Lindenau, Pwg und die Gleise der Ortsgruppen', () => {
  openBook(
    levels()
      .find((x) => x.id === 'region-zugbildung')!
      .build(),
  );
  expect(
    screen.getByText('Dg 6102 → Dg 6103').parentElement!.textContent,
  ).toMatch(/G 12.1.*Gleis G5.*Westmark.*Kohle fassen.*Wasser fassen/);
  expect(
    screen.getByText('Dg 6101 → Dg 6104').parentElement!.textContent,
  ).toMatch(/XIII H.*Gleis G6.*Ostheide.*Kohle fassen.*Wasser fassen/);
  const row = within(screen.getByRole('row', { name: /^Lindenau/ }));
  const shared = row.getByText('Falkenried → Lindenau');
  fireEvent.click(shared);
  const details = shared.closest('details')!;
  expect(details.open).toBe(true);
  const groups = within(details).getAllByRole('listitem');
  expect(groups).toHaveLength(2);
  expect(groups[0].textContent).toMatch(/^Lindenau · \d+ Wagen/);
  expect(groups[1].textContent).toMatch(/^Falkenried · \d+ Wagen/);
  for (const group of groups)
    expect(within(group).getByText(/Gleis G/)).toBeTruthy();
  expect(row.getByText('Rosenburg → Lindenau')).toBeTruthy();
  expect(screen.getByText(/Pwg · 4 vor Ort/)).toBeTruthy();
  expect(screen.getByText(/Gleis G5 · Pwg/)).toBeTruthy();
  expect(screen.getAllByText(/A1 · Begleitwagen · Pwg/)).toHaveLength(2);
  expect(
    screen.queryByRole('button', { name: 'Sonderübergabe beantragen' }),
  ).toBeNull();
});
it('meldet eine dringende Bedienung nur einmal', () => {
  const game = openBook(startRegion('falkenried'));
  fireEvent.click(
    screen.getByRole('button', { name: 'Sonderübergabe beantragen' }),
  );
  expect(game.commands).toContainEqual({ type: 'expediteCollection' });
  expect(game.latest.state.region!.dispatch!.urgent).toBe(true);
  expect(
    screen
      .getByRole('button', { name: 'Dringlichkeit gemeldet' })
      .hasAttribute('disabled'),
  ).toBe(true);
});
it('unterscheidet in Falkenried Durchgang und Ortsgruppe', () => {
  const s = levels()
    .find((x) => x.id === 'region-uebergabe')!
    .build();
  const v = s.region!.dispatch!.visit!;
  openBook(s);
  expect(screen.getByText(/Absetzen ·/).textContent).toContain(
    s.vehicles[v.drop[0]].number,
  );
  expect(screen.getByText(/Durchgang ·/).textContent).toContain(
    s.vehicles[v.through[0]].number,
  );
  expect(
    screen.getByRole('button', { name: 'Weiterfahrt vorbereiten' }),
  ).toBeTruthy();
});

it('bezieht den Güterwagenzettel auf den aktuellen Halt und nennt das Durchgangsziel', () => {
  const s = levels()
    .find((l) => l.id === 'region-uebergabe')!
    .build();
  const consist = s.consists.find((c) => c.vehicleIds.includes(VISIT_ENGINE))!;
  const visit = s.region!.dispatch!.visit!;
  renderWithGame(
    (ctx) => (
      <WagonNotePanel
        ctx={ctx}
        consist={consist}
        neighbourId="lindenau"
        trip={null}
      />
    ),
    s,
    null,
  );
  const note = within(screen.getByRole('group', { name: 'Güterwagenzettel' }));
  for (const id of visit.drop)
    expect(
      note.getByText(s.vehicles[id].number + ' · Hier absetzen · Falkenried'),
    ).toBeTruthy();
  for (const id of visit.through)
    expect(
      note.getByText(s.vehicles[id].number + ' · Durchgang nach Lindenau'),
    ).toBeTruthy();
});
