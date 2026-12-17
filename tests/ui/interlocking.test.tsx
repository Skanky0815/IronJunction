import { expressGoodsWagon } from '../../src/simulation/express-goods';
import { signalAspect } from '../../src/simulation/signalling';
import { parked } from '../../src/test-levels/kit';
import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { t3BeforeA } from '../helpers/west-entry';
import { applyCommand } from '../../src/simulation/engine';
import { dueNow } from '../helpers/line-arrival';

function button(name: string | RegExp) {
  return screen.getByRole('button', { name }) as HTMLButtonElement;
}

function click(name: string | RegExp) {
  fireEvent.click(button(name));
}

function pressed(name: string) {
  return button(name).getAttribute('aria-pressed');
}

function routeText(element: HTMLElement) {
  return element.closest('.route-pair-switch')?.textContent ?? '';
}

function prepared() {
  return screen.getByTestId('prepared-route').textContent ?? '';
}

function routes() {
  return screen.getByRole('region', { name: 'Fahrstraße sperren' });
}

function openInterlocking(beforeA = true) {
  const state = createWorld();
  if (beforeA) t3BeforeA(state);
  const game = renderShell(state);
  click('2Stellwerk Fw');
  return game;
}

describe('Hebelbank', () => {
  it('shows lever positions and locks points under a prepared route', () => {
    openInterlocking();
    expect(
      screen.getByRole('heading', { name: 'Falkenried West' }),
    ).toBeTruthy();
    expect(pressed('Hebel Fw · 4 umlegen')).toBe('false');
    click('Hebel Fw · 4 umlegen');
    expect(pressed('Hebel Fw · 4 umlegen')).toBe('true');
    click('Hebel Fw · 4 umlegen');
    const w01 = button('Hebel Fw · 1 umlegen');
    expect(
      w01.querySelector('.mechanical-lever-art')?.getAttribute('data-reversed'),
    ).toBe('false');
    expect(w01.querySelector('.mechanical-lever-plate')?.textContent).toBe('1');
    click('Hebel Fw · 1 umlegen');
    click('Hebel Fw · 3 umlegen');
    expect(
      w01.querySelector('.mechanical-lever-art')?.getAttribute('data-reversed'),
    ).toBe('true');
    click('Fahrstraße ab A sperren');
    expect(prepared()).toContain('A4');
    expect(button('Hebel Fw · 4 umlegen').disabled).toBe(true);
    expect(button('Hebel Fw · 4 umlegen').title).toMatch(/Fahrstraße V-A/);
    click('Vorbereitete Fahrstraße V-A auflösen');
    expect(button('Hebel Fw · 4 umlegen').disabled).toBe(false);
    click('Fo Falkenried Ost');
    expect(
      screen.getByRole('heading', { name: 'Falkenried Ost' }),
    ).toBeTruthy();
    expect(button('Hebel Fo · 13 umlegen')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Signalhebel Vn umlegen' }),
    ).toBeNull();
    expect(routeText(button('Fahrstraße ab N sperren'))).toContain('N2');
  });

  it('lets Fo clear Sp2o only behind a locked route and protects W13', () => {
    openInterlocking();
    click('Fo Falkenried Ost');
    click('Erlaubnis für Ausfahrt nach Lindenau anfragen');
    expect(button('Signalhebel Fo · Hs 2 umlegen').disabled).toBe(true);
    expect(routeText(button('Fahrstraße ab P2/Hs 2 sperren'))).toContain(
      'P2/Hs 2Lindenau',
    );
    click('Hebel Fo · 13 umlegen');
    expect(pressed('Hebel Fo · 13 umlegen')).toBe('true');
    click('Fahrstraße ab Hs 2 sperren');
    expect(prepared()).toContain('Hs 2Anschl. Sägewerk');
    click('Signalhebel Fo · Hs 2 umlegen');
    expect(pressed('Signalhebel Fo · Hs 2 umlegen')).toBe('true');
    expect(button('Hebel Fo · 13 umlegen').disabled).toBe(true);
    click('Vorbereitete Fahrstraße V-Sp2o auflösen');
    expect(button('Signalhebel Fo · Hs 2 umlegen').disabled).toBe(true);
  });

  it('orders boxes west to east, detects routes from points and enforces the lever order', () => {
    openInterlocking();
    const tabs = screen.getByRole('navigation', {
      name: 'Örtliche Stellwerke',
    });
    expect(
      within(tabs)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Bkw', 'Fw', 'Fo', 'Bk']);
    expect(
      within(tabs)
        .getByRole('button', { name: 'Bk Blockstelle Lindenau' })
        .getAttribute('data-automatic'),
    ).toBe('true');
    expect(within(routes()).queryAllByRole('combobox')).toHaveLength(0);
    const route = () => button('Fahrstraße ab A sperren');
    const main = () => button('Signalhebel A umlegen');
    expect(routeText(route())).toContain('A2');
    expect(main().disabled).toBe(true);
    for (const label of ['A2', 'A3', 'A4', 'A5'])
      expect(
        within(routes())
          .getAllByRole('group')
          .filter(
            (b) =>
              b.textContent?.includes(label) &&
              !b.textContent.includes('über EKW'),
          ),
      ).toHaveLength(1);
    expect(
      within(routes())
        .getAllByRole('group')
        .filter((b) => b.textContent?.includes('über EKW')),
    ).toHaveLength(2);
    click('Hebel Fw · 1 umlegen');
    click('Hebel Fw · 3 umlegen');
    expect(routeText(route())).toContain('A4');
    fireEvent.click(route());
    expect(main().disabled).toBe(false);
    click('Vorbereitete Fahrstraße V-A auflösen');
    click('Hebel Fw · 6 umlegen');
    expect(routeText(route())).toContain('A5');
    fireEvent.click(route());
    expect(prepared()).toContain('A5');
    expect(button('Signalhebel Fw · Hs 4 umlegen').disabled).toBe(true);
    fireEvent.click(main());
    expect(main().getAttribute('aria-pressed')).toBe('true');
    click('Stellwerkleiste schließen');
    expect(screen.queryByRole('heading', { name: 'Tenderlok T 3' })).toBeNull();
  });
});

describe('Fahrstraßen und Signale', () => {
  it('requires neutral before selecting the opposing route on the same knebel', () => {
    const game = openInterlocking();
    click('Hebel Fw · 7 umlegen');
    click('Fahrstraße ab Hs D sperren');
    const pair = screen.getByTestId('prepared-route');
    expect(pair.getAttribute('data-position')).toBe('forward');
    const reverse = within(pair).getByRole('button', {
      name: 'Fahrstraße ab Hs 3 sperren',
    }) as HTMLButtonElement;
    expect(reverse.disabled).toBe(true);
    fireEvent.click(reverse);
    expect(
      game.latest.state.preparedRoutes.map((route) => route.signalId),
    ).toEqual(['SpD']);
    click('Vorbereitete Fahrstraße V-SpD auflösen');
    expect(pair.getAttribute('data-position')).toBe('neutral');
    click('Fahrstraße ab Hs 3 sperren');
    expect(pair.getAttribute('data-position')).toBe('backward');
    expect(
      game.latest.state.preparedRoutes.map((route) => route.signalId),
    ).toEqual(['Sp3w']);
    expect(button('Hebel Fw · 7 umlegen').disabled).toBe(true);
    click('Vorbereitete Fahrstraße V-Sp3w auflösen');
    expect(pair.getAttribute('data-position')).toBe('neutral');
    expect(button('Hebel Fw · 7 umlegen').disabled).toBe(false);
  });

  it('locks and releases a route and shows platform and group exits', () => {
    const game = openInterlocking();
    fireEvent.click(
      within(routes()).getByRole('button', {
        name: 'Fahrstraße ab A sperren',
      }),
    );
    expect(button('Hebel Fw · 1 umlegen').disabled).toBe(true);
    click('Vorbereitete Fahrstraße V-A auflösen');
    expect(button('Hebel Fw · 1 umlegen').disabled).toBe(false);
    for (const [id, heading, text] of [
      ['P', 'Gruppenausfahrsignal P', 'nach Osten'],
      ['Q', 'Gruppenausfahrsignal Q', 'nach Westen'],
      ['P2', 'Formhauptsignal P2', 'Ausfahrt'],
      ['Q2', 'Formhauptsignal Q2', 'Ausfahrt'],
    ]) {
      game.select({ kind: 'signal', id });
      expect(screen.getByRole('heading', { name: heading })).toBeTruthy();
      expect(document.querySelector('.signal-panel')?.textContent).toContain(
        text,
      );
    }
    game.select({ kind: 'signal', id: 'P' });
    expect(document.querySelector('.signal-panel')?.textContent).toContain(
      'Übergabe I, II und III',
    );
    expect(
      document.querySelector('.signal-preview')?.getAttribute('data-aspect'),
    ).toBe('halt');
  });

  it('keeps A at stop until its route is reserved and locks it while clear', () => {
    const state = createWorld();
    t3BeforeA(state);
    const game = renderShell(state);
    game.send({ type: 'interlockingMode', mode: 'automatic' });
    game.select({ kind: 'signal', id: 'A' });
    expect(
      screen.getByRole('heading', { name: 'Formhauptsignal A' }),
    ).toBeTruthy();
    expect(document.querySelector('.historic-signal')?.textContent).toContain(
      '7 · Halt',
    );
    click('Signal sperren');
    game.send({ type: 'movementMode', consistId: 'c1', mode: 'train' });
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 400,
    });
    game.select({ kind: 'vehicle', id: 'lok-01' });
    expect(game.latest.state.reservations.some((r) => r.id === 'F-c1')).toBe(
      true,
    );
    expect(screen.queryByTestId('reservation-status')).toBeNull();
    game.select({ kind: 'signal', id: 'A' });
    click('Signal freigeben');
    game.run(1);
    expect(document.querySelector('.historic-signal')?.textContent).toContain(
      '8a · Fahrt frei',
    );
    expect(button('Signal sperren').disabled).toBe(true);
  });

  it('prepares a route without an order and hands it to a later trip', () => {
    const game = openInterlocking();
    expect(routeText(screen.getByTestId('detected-route-A'))).toContain('A2');
    fireEvent.click(
      within(routes()).getByRole('button', {
        name: 'Fahrstraße ab A sperren',
      }),
    );
    expect(prepared()).toContain('A2');
    expect(button('Hebel Fw · 1 umlegen').disabled).toBe(true);
    click('Signalhebel A umlegen');
    game.send({ type: 'movementMode', consistId: 'c1', mode: 'train' });
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 380,
    });
    game.run(2);
    click('2Stellwerk Fw');
    expect(button('A eingerastet').title).toContain('Befahren durch c1');
    expect(
      screen.queryByRole('button', { name: 'Fahrt F-c1 starten' }),
    ).toBeNull();
  });
});

describe('Rangierhalt', () => {
  it('gibt einem Verband im Westkopf das Rangieren über Ra-W frei und nimmt es zurück', () => {
    const game = openInterlocking(false);
    const area = screen.getByRole('region', {
      name: 'Rangieren über Rangierhalttafel West',
    });
    const grant = () =>
      within(area).getByRole('button', {
        name: /^Rangieren freigeben: T 3.* über Rangierhalttafel West$/,
      });
    fireEvent.click(grant());
    expect(game.latest.state.shuntPermits).toEqual([
      { consistId: 'c1', markerId: 'Ra-W', passed: false },
    ]);
    fireEvent.click(
      within(area).getByRole('button', { name: /^Freigabe zurücknehmen/ }),
    );
    expect(game.latest.state.shuntPermits).toEqual([]);
    expect(grant()).toBeTruthy();
  });
});

describe('Freimeldung und Block', () => {
  it('shows occupancy lamps with occupants and reports the hovered block', () => {
    const game = openInterlocking();
    const lamps = screen.getByTestId('track-detection');
    const g2 = within(lamps)
      .getByText('Gl3')
      .closest('.track-lamp') as HTMLElement;
    expect(g2.getAttribute('data-state')).toBe('occupied');
    expect(g2.title).toMatch(/Belegt durch Om 41201/);
    const g1 = within(lamps)
      .getByText('Gl2 P2/Q2')
      .closest('.track-lamp') as HTMLElement;
    expect(g1.getAttribute('data-state')).toBe('free');
    fireEvent.focus(g2);
    expect(game.latest.ctx!.ui.hover.hoveredBlock).toMatch(/block-g2/);
    const gl2 = within(routes())
      .getAllByRole('button')
      .find((b) => routeText(b).includes('A3'))!;
    expect(gl2.title).toMatch(/Fw · 1 − .*umlegen|Fw · 1 −, Fw · 4 − umlegen/);
  });

  it('requests line permission from Westhafen in Fw', () => {
    openInterlocking(false);
    click(/^Fw /);
    const field = screen.getByTestId('line-block-west');
    expect(field.getAttribute('data-state')).toBe('free');
    expect(field.getAttribute('data-direction')).toBe('neutral');
    fireEvent.click(
      within(field).getByRole('button', {
        name: 'Erlaubnis für Ausfahrt nach Westhafen anfragen',
      }),
    );
    expect(field.getAttribute('data-direction')).toBe('outbound');
    expect(field.title).toMatch(/Ausfahrt nach Westhafen/);
    click('Ausfahrterlaubnis zurückgeben');
    expect(field.getAttribute('data-direction')).toBe('neutral');
  });

  it('stimmt im Streckenblockfeld dem angebotenen Zug aus Lindenau zu', () => {
    const state = createWorld();
    applyCommand(state, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 1800,
    });
    dueNow(state, 'passenger');
    const game = renderShell(state);
    game.run(3);
    click('2Stellwerk Fw');
    click('Fo Falkenried Ost');
    const field = screen.getByTestId('line-dispatch-east');
    expect(field.textContent).toContain('P 802 · bittet um Zustimmung');
    fireEvent.click(
      within(field).getByRole('button', {
        name: 'Zustimmung für P 802 erteilen',
      }),
    );
    expect(game.commands).toContainEqual({
      type: 'grantDispatch',
      consistId: 'personenzug',
    });
    const line = game.latest.state.lineBlocks.find((l) => l.id === 'east')!;
    expect(line.offers).toEqual([{ consistId: 'personenzug', granted: true }]);
    expect(field.textContent).toContain('P 802 · Zustimmung erteilt');
    click('Zustimmung für P 802 zurücknehmen');
    expect(field.textContent).toContain('P 802 · bittet um Zustimmung');
    click('Zustimmung für P 802 erteilen');
    game.run(2);
    expect(screen.getByTestId('line-dispatch-east').textContent).toMatch(
      /P 802 · kommt, Abschnitt 1\/3/,
    );
  });

  it('runs block post Bk automatically and by hand', () => {
    openInterlocking();
    click('Fo Falkenried Ost');
    click('Erlaubnis für Ausfahrt nach Lindenau anfragen');
    click(/^Bk /);
    const post = screen.getByTestId('block-post-Bk');
    const aspect = (id: string) =>
      within(post).getByTestId(id).getAttribute('data-aspect');
    expect(aspect('block-signal-Bk2')).toBe('proceed');
    expect(aspect('block-signal-Bk1')).toBe('halt');
    expect(button('Signalhebel Bk2 umlegen').disabled).toBe(true);
    expect(button('Signalhebel Bk2 umlegen').title).toContain(
      'Selbstblock aktiv',
    );
    fireEvent.click(
      within(post).getByRole('button', { name: 'Selbstblock Bk ausschalten' }),
    );
    expect(post.textContent).toContain('VON HAND');
    expect(aspect('block-signal-Bk2')).toBe('halt');
    click('Signalhebel Bk2 umlegen');
    expect(aspect('block-signal-Bk2')).toBe('proceed');
    fireEvent.click(
      within(post).getByRole('button', { name: 'Selbstblock Bk einschalten' }),
    );
    expect(button('Signalhebel Bk2 umlegen').disabled).toBe(true);
  });
});

it('sichert SpO einmal für die Abholung von G 11190 und lässt N auf Halt', () => {
  const s = createWorld(),
    c = s.consists[0],
    wagon = expressGoodsWagon();
  c.path = [{ edgeId: 'de', direction: -1 }];
  c.head = s.network.edges.de.geometry.length - 150;
  s.vehicles[wagon.id] = wagon;
  s.consists.push(parked('express-stock', [wagon.id], 'g1', 350, 'Abgestellt'));
  const game = renderShell(s);
  click('2Stellwerk Fw');
  click('Fo Falkenried Ost');
  const route = button('Fahrstraße ab Hs O sperren');
  expect(route.disabled).toBe(false);

  fireEvent.click(route);
  expect(game.latest.state.preparedRoutes).toHaveLength(1);
  click('Signalhebel Fo · Hs O umlegen');
  expect(button('Signalhebel N umlegen').disabled).toBe(true);
  expect(signalAspect(game.latest.state, 'N')).toBe('halt');
  expect(signalAspect(game.latest.state, 'SpO')).toBe('proceed');
  game.send({ type: 'driveTo', consistId: c.id, edgeId: 'g1', distance: 300 });
  game.run(180);
  expect(game.latest.state.consists[0].stopReason).toBe('occupied');
  game.send({ type: 'couple', consistId: c.id });
  game.run(120);
  expect(
    game.latest.state.consists.find((x) => x.vehicleIds.includes('lok-01'))
      ?.vehicleIds,
  ).toContain(wagon.id);
});

it('opens inspectors from a lever without changing the addressed equipment', () => {
  const game = openInterlocking();
  const before = game.latest.state.network.switches.find(
    (sw) => sw.id === 'W01',
  )!.active;
  fireEvent.contextMenu(button('Hebel Fw · 1 umlegen'));
  expect(screen.getByRole('heading', { name: 'Weiche Fw · 1' })).toBeTruthy();
  expect(
    game.latest.state.network.switches.find((sw) => sw.id === 'W01')!.active,
  ).toBe(before);
  click('2Stellwerk Fw');
  fireEvent.keyDown(button('Signalhebel Fw · Hs W umlegen'), {
    key: 'Enter',
    altKey: true,
  });
  expect(
    screen.getByRole('heading', { name: 'Gleissperrsignal Hs W' }),
  ).toBeTruthy();
});

it.each(['Strecke', 'Bahnhof'])(
  'sperrt bei einer Einfahrt aus Lindenau (%s) für Gleis 2 nur den Rangierweg bis Ra 10 West',
  (phase) => {
    const s = createWorld();
    const c = s.consists[0];
    c.path = [{ edgeId: 'g1', direction: -1 }];
    c.head = 300;
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 1800,
    });
    dueNow(s, 'passenger');
    const east = s.lineBlocks.find((l) => l.id === 'east')!;
    if (phase === 'Bahnhof') {
      const passenger = s.consists.find(
        (x) => x.id === s.passenger!.consistId,
      )!;
      delete passenger.offstage;
      passenger.path = [{ edgeId: 'g0', direction: -1 }];
      passenger.head = 340;
      passenger.movementMode = 'train';
      s.passenger!.phase = 'boarding';
      s.passenger!.dwellRemaining = 240;
    } else
      east.trains.push({
        consistId: s.passenger!.consistId,
        direction: 'inbound',
        position: 100,
        speed: 5,
      });
    applyCommand(s, { type: 'pullOut', consistId: c.id, signalId: 'SpW' });
    const game = renderShell(s);
    click('2Stellwerk Fw');
    const lever = screen.getByTestId('detected-route-Sp2w');
    expect(routeText(lever)).toContain('Ra 10');
    fireEvent.click(lever);
    const state = game.latest.state;
    expect(
      state.preparedRoutes[0]?.signalId,
      state.events.at(-1)?.message,
    ).toBe('Sp2w');
    expect(state.lineBlocks.find((l) => l.id === 'west')?.direction).toBe(
      'neutral',
    );
    expect(signalAspect(state, 'Q2')).toBe('halt');
    game.send({ type: 'signal', signalId: 'Sp2w', enabled: true });
    game.run(180);
    const end = game.latest.state.consists.find((x) => x.id === c.id)!;
    expect(end.path.at(-1)?.edgeId, end.status).toBe('west');
    expect(end.speed).toBe(0);
    expect(end.signalWait).toBeUndefined();
    click('Vorbereitete Fahrstraße V-Sp2w auflösen');
    expect(game.latest.state.preparedRoutes).toHaveLength(0);
  },
);
