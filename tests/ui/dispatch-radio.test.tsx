import { loadingWorld } from '../../src/test-levels/loading-world';
import { expect, it } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithGame, Shell } from './harness';
import { RadioToasts } from '../../src/ui/radio/RadioToasts';
import { createWorld } from '../../src/simulation/world';
import { configurePassenger } from '../../src/simulation/passenger';
import { dueNow } from '../helpers/line-arrival';
import { offstageAt, portalById } from '../../src/simulation/portals';
import { consistLength } from '../../src/simulation/track';

it.each(['west', 'east'])(
  'öffnet für %s nur das zuständige Stellwerk',
  (side) => {
    const s = createWorld();
    configurePassenger(s, true, 1800);
    const p = s.passenger!;
    const c = s.consists.find((c) => c.id === p.consistId)!;
    p.direction = side === 'west' ? 'eastbound' : 'westbound';
    const portal = portalById(s.network, side);
    Object.assign(c, offstageAt(portal, consistLength(s, c)));
    dueNow(s, 'passenger');
    const game = renderWithGame(
      (ctx) => (
        <>
          <Shell ctx={ctx} />
          <RadioToasts ctx={ctx} />
        </>
      ),
      s,
    );
    game.run(3);
    const line = s.network.lines.find((l) => l.id === portal.lineId)!;
    const before = structuredClone(game.latest.state.lineBlocks);
    fireEvent.click(screen.getByRole('button', { name: 'Zum Stellwerk' }));
    expect(game.latest.ctx!.ui.nav.selection).toEqual({
      kind: 'interlocking',
      id: line.interlockingId,
    });
    expect(game.commands).toEqual([]);
    expect(game.latest.state.lineBlocks).toEqual(before);
    expect(
      game.latest.state.lineBlocks.find((l) => l.id === line.id)?.offers,
    ).toEqual([{ consistId: c.id, granted: false }]);
  },
);

it('zeigt dem Fdl die Annahme der eigenen Lok und die ausstehende Ausfahrterlaubnis', () => {
  const s = loadingWorld();
  const game = renderWithGame((ctx) => <Shell ctx={ctx} />, s);
  game.send({
    type: 'departTransfer',
    consistId: 'c1',
    neighbourId: 'lindenau',
  });
  fireEvent.click(screen.getByRole('button', { name: '2Stellwerk Fw' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fo Falkenried Ost' }));
  const field = screen.getByTestId('line-dispatch-east');
  game.run(2);
  expect(field.textContent).toContain('Lz 20003 · angemeldet');
  expect(
    game.latest.state.lineBlocks.find((l) => l.id === 'east')!.accepted,
  ).toEqual([]);
  const name = 'Lz 20003 bei Lindenau anfragen';
  fireEvent.click(screen.getByRole('button', { name }));
  expect(game.commands.at(-1)).toEqual({
    type: 'offerTransfer',
    tripId: game.latest.state.transfers.trips[0].id,
  });
  expect(screen.queryByRole('button', { name })).toBeNull();
  expect(field.textContent).toContain('Lz 20003 · angenommen');
  expect(field.textContent).toContain('Ausfahrterlaubnis anfragen');
  expect(
    screen.queryByRole('button', { name: /Zustimmung für Lz/ }),
  ).toBeNull();
  game.send({ type: 'cancelTransfer', locomotiveId: 'lok-01' });
  expect(field.textContent).not.toContain('Lz 20003');
});

it('bietet die Weiterfahrt eines Personenzugs am Zielstellwerk genau einmal an', () => {
  const s = loadingWorld();
  configurePassenger(s, true, 1800);
  const p = s.passenger!;
  p.direction = 'eastbound';
  const c = s.consists.find((x) => x.id === p.consistId)!;
  delete c.offstage;
  c.path = [{ edgeId: 'g1', direction: 1 }];
  c.head = 350;
  c.train = { category: 'P', number: 802 };
  p.phase = 'departing';
  const game = renderWithGame((ctx) => <Shell ctx={ctx} />, s);
  fireEvent.click(screen.getByRole('button', { name: '2Stellwerk Fw' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fo Falkenried Ost' }));
  const name = 'P 802 bei Lindenau anfragen';
  fireEvent.click(screen.getByRole('button', { name }));
  expect(game.commands.at(-1)).toEqual({
    type: 'offerService',
    lineId: 'east',
    consistId: c.id,
    visit: p.visit,
  });
  expect(screen.queryByRole('button', { name })).toBeNull();
  expect(screen.getByTestId('line-dispatch-east').textContent).toContain(
    'Ausfahrterlaubnis',
  );
});
