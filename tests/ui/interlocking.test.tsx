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
  click('Stellwerke');
  return game;
}

describe('Hebelbank', () => {
  it('shows lever positions and locks points under a prepared route', () => {
    openInterlocking();
    expect(
      screen.getByRole('heading', { name: 'Falkenried West' }),
    ).toBeTruthy();
    expect(pressed('Hebel W02 umlegen')).toBe('false');
    click('Hebel W02 umlegen');
    expect(pressed('Hebel W02 umlegen')).toBe('true');
    click('Hebel W02 umlegen');
    const w01 = button('Hebel W01 umlegen');
    expect(w01.querySelector('.lever-position')?.textContent).toBe('+');
    expect(
      screen.getByRole('img', { name: 'W01: + gerader Strang' }),
    ).toBeTruthy();
    click('Hebel W01 umlegen');
    expect(w01.querySelector('.lever-position')?.textContent).toBe('−');
    expect(screen.getByRole('img', { name: 'W01: − Abzweig' })).toBeTruthy();
    click('Fahrstraße ab A sperren');
    expect(prepared()).toContain('A – Gl4');
    expect(button('Hebel W02 umlegen').disabled).toBe(true);
    expect(button('Hebel W02 umlegen').title).toMatch(/Fahrstraße V-A/);
    click('Vorbereitete Fahrstraße V-A auflösen');
    expect(button('Hebel W02 umlegen').disabled).toBe(false);
    click('Ai Anschlüsse Industrie');
    expect(
      screen.getByRole('heading', { name: 'Anschlüsse Industrie' }),
    ).toBeTruthy();
    expect(button('Hebel W05 umlegen')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Signalhebel Vn umlegen' }),
    ).toBeNull();
    expect(button('Fahrstraße ab N sperren').textContent).toContain('N – F');
  });

  it('lets Ai clear SpI only behind a locked route and protects W05', () => {
    openInterlocking();
    click('Ai Anschlüsse Industrie');
    expect(button('Signalhebel SpI umlegen').disabled).toBe(true);
    click('Hebel W05 umlegen');
    expect(pressed('Hebel W05 umlegen')).toBe('true');
    click('Fahrstraße ab SpI sperren');
    expect(prepared()).toContain('SpI – Säge');
    click('Signalhebel SpI umlegen');
    expect(pressed('Signalhebel SpI umlegen')).toBe('true');
    expect(button('Hebel W05 umlegen').disabled).toBe(true);
    click('Vorbereitete Fahrstraße V-SpI auflösen');
    expect(button('Signalhebel SpI umlegen').disabled).toBe(true);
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
    ).toEqual(['Bkw', 'Fw', 'Fo', 'Ai', 'Bk']);
    expect(
      within(tabs)
        .getByRole('button', { name: 'Bk Blockstelle Lindenau' })
        .getAttribute('data-automatic'),
    ).toBe('true');
    expect(within(routes()).queryAllByRole('combobox')).toHaveLength(0);
    const route = () => button('Fahrstraße ab A sperren');
    const main = () => button('Signalhebel A umlegen');
    expect(route().textContent).toContain('A – Gl2');
    expect(main().disabled).toBe(true);
    for (const label of ['A – Gl2', 'A – Gl3', 'A – Gl4', 'A – Gl5'])
      expect(
        within(routes())
          .getAllByRole('button')
          .filter(
            (b) =>
              b.textContent?.includes(label) &&
              !b.textContent.includes('über EKW'),
          ),
      ).toHaveLength(1);
    expect(
      within(routes())
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes('A – Gl3 über EKW')),
    ).toHaveLength(1);
    click('Hebel W01 umlegen');
    expect(route().textContent).toContain('A – Gl4');
    fireEvent.click(route());
    expect(main().disabled).toBe(false);
    click('Vorbereitete Fahrstraße V-A auflösen');
    click('Hebel W08 umlegen');
    expect(route().textContent).toContain('A – Gl5');
    fireEvent.click(route());
    expect(prepared()).toContain('A – Gl5');
    expect(button('Signalhebel Sp4w umlegen').disabled).toBe(true);
    fireEvent.click(main());
    expect(main().getAttribute('aria-pressed')).toBe('true');
    click('Stellwerkleiste schließen');
    expect(screen.queryByRole('heading', { name: 'Tenderlok T 3' })).toBeNull();
  });
});

describe('Fahrstraßen und Signale', () => {
  it('locks and releases a route and shows platform and group exits', () => {
    const game = openInterlocking();
    fireEvent.click(
      within(routes()).getByRole('button', {
        name: 'Fahrstraße ab A sperren',
      }),
    );
    expect(button('Hebel W01 umlegen').disabled).toBe(true);
    click('Vorbereitete Fahrstraße V-A auflösen');
    expect(button('Hebel W01 umlegen').disabled).toBe(false);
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
    expect(screen.getByTestId('detected-route-A').textContent).toContain(
      'A – Gl2',
    );
    fireEvent.click(
      within(routes()).getByRole('button', {
        name: 'Fahrstraße ab A sperren',
      }),
    );
    expect(prepared()).toContain('A – Gl2');
    expect(button('Hebel W01 umlegen').disabled).toBe(true);
    click('Signalhebel A umlegen');
    game.send({ type: 'movementMode', consistId: 'c1', mode: 'train' });
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 380,
    });
    game.run(2);
    click('Stellwerke');
    expect(prepared()).toContain('BEFAHREN');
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
      .find((b) => b.textContent?.includes('A – Gl3'))!;
    expect(gl2.title).toMatch(/W01 − .*umlegen|W01 −, W02 − umlegen/);
  });

  it('requests line permission from Westhafen in Fw', () => {
    openInterlocking(false);
    click(/^Fw /);
    const field = screen.getByTestId('line-block-west');
    expect(field.getAttribute('data-state')).toBe('free');
    expect(field.getAttribute('data-direction')).toBe('inbound');
    fireEvent.click(
      within(field).getByRole('button', {
        name: 'Erlaubnis für Ausfahrt nach Westhafen anfragen',
      }),
    );
    expect(field.getAttribute('data-direction')).toBe('outbound');
    expect(field.title).toMatch(/Ausfahrt nach Westhafen/);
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
    click('Stellwerke');
    click('Ai Anschlüsse Industrie');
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
    game.run(2);
    expect(screen.getByTestId('line-dispatch-east').textContent).toMatch(
      /P 802 · kommt, Abschnitt 1\/3/,
    );
  });

  it('runs block post Bk automatically and by hand', () => {
    openInterlocking();
    click(/^Bk /);
    const post = screen.getByTestId('block-post-Bk');
    const aspect = (id: string) =>
      within(post).getByTestId(id).getAttribute('data-aspect');
    expect(aspect('block-signal-Bk1')).toBe('proceed');
    expect(aspect('block-signal-Bk2')).toBe('halt');
    expect(button('Signalhebel Bk1 umlegen').disabled).toBe(true);
    expect(button('Signalhebel Bk1 umlegen').textContent).toContain('SELBST');
    fireEvent.click(
      within(post).getByRole('button', { name: 'Selbstblock Bk ausschalten' }),
    );
    expect(post.textContent).toContain('VON HAND');
    expect(aspect('block-signal-Bk1')).toBe('halt');
    click('Signalhebel Bk1 umlegen');
    expect(aspect('block-signal-Bk1')).toBe('proceed');
    fireEvent.click(
      within(post).getByRole('button', { name: 'Selbstblock Bk einschalten' }),
    );
    expect(button('Signalhebel Bk1 umlegen').disabled).toBe(true);
  });
});

it('sichert F/SpO einmal für die Abholung von G 11190 und lässt F auf Halt', () => {
  const s = createWorld(),
    c = s.consists[0],
    wagon = expressGoodsWagon();
  c.path = [{ edgeId: 'de', direction: -1 }];
  c.head = s.network.edges.de.geometry.length - 150;
  s.vehicles[wagon.id] = wagon;
  s.consists.push(parked('express-stock', [wagon.id], 'g1', 350, 'Abgestellt'));
  const game = renderShell(s);
  click('Stellwerke');
  click('Fo Falkenried Ost');
  const route = button('Fahrstraße ab F/SpO sperren');
  expect(route.disabled).toBe(false);
  expect(route.textContent).toContain('RANGIEREN');
  expect(
    screen.queryByRole('button', { name: 'Fahrstraße ab SpO sperren' }),
  ).toBeNull();
  fireEvent.click(route);
  expect(game.latest.state.preparedRoutes).toHaveLength(1);
  click('Signalhebel SpO umlegen');
  expect(button('Signalhebel F umlegen').disabled).toBe(true);
  expect(signalAspect(game.latest.state, 'F')).toBe('halt');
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
