import { startRegion } from '../../src/simulation/region-start';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import type { GameState, LineTrain } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import {
  arriveAtNeighbour,
  neighbourOf,
} from '../../src/simulation/neighbours';
import { applyCommand } from '../../src/simulation/engine';
import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { virtualLength } from '../../src/simulation/virtual-line';
import { lineOverview } from '../../src/ui/line-overview/line-overview-view';
import { renderShell } from './harness';

function heading(name: string) {
  return within(detail()).getByRole('heading', { name });
}

function line(s: GameState, id: 'east' | 'west') {
  return s.lineBlocks.find((l) => l.id === id)!;
}

function numbered(
  s: GameState,
  id: string,
  train: { category: 'P' | 'Dg' | 'Üb'; number: number },
) {
  s.consists.find((c) => c.id === id)!.train = train;
}

function place(s: GameState, id: 'east' | 'west', t: LineTrain) {
  line(s, id).direction = t.direction;
  line(s, id).trains.push(t);
}

function sawDelivery(s: GameState) {
  const incoming = s.freight!.incomingIds;
  s.orders = s.orders.filter((o) => !incoming.includes(o.vehicleId));
  incoming.forEach((id, i) => {
    const v = s.vehicles[id];
    if (i > 1)
      return Object.assign(v, { orderId: null, load: 0, cargo: 'Leer' });
    s.orders.push({
      id: `Wt${i}`,
      vehicleId: id,
      transportId: 'T-test',
      from: 'lindenau',
      to: 'saw',
      site: 'sawLogs',
      operation: 'unload',
      commodity: 'Rundholz',
      amount: 10,
      duration: 600,
      remaining: 600,
      phase: 'pending',
    });
    Object.assign(v, { orderId: `Wt${i}`, load: 10, cargo: 'Rundholz' });
  });
}

function traffic() {
  const s = loadingWorld();
  configurePassenger(s, true, 1800);
  configureThrough(s, 'goods', true, 1800);
  applyCommand(s, { type: 'requestFreight' });
  numbered(s, 'personenzug', { category: 'P', number: 1001 });
  numbered(s, 'durchgangsgueterzug', { category: 'Dg', number: 6701 });
  numbered(s, 'uebergabe', { category: 'Üb', number: 44001 });
  sawDelivery(s);
  return s;
}

function openOverview() {
  fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
  return screen.getByRole('dialog', { name: 'Streckenübersicht' });
}

function detail() {
  return screen.getByRole('region', { name: 'Details' });
}

describe('Streckenübersicht', () => {
  it('zeigt Reihenfolge, Richtung und wartende Züge je Korridor', () => {
    const s = traffic();
    const east = virtualLength(s, 'east');
    place(s, 'east', {
      consistId: 'personenzug',
      direction: 'inbound',
      position: east,
      speed: 0,
    });
    place(s, 'east', {
      consistId: 'durchgangsgueterzug',
      direction: 'inbound',
      position: east / 2,
      speed: 12,
    });
    place(s, 'west', {
      consistId: 'uebergabe',
      direction: 'outbound',
      position: 800,
      speed: 10,
    });
    renderShell(s, null);
    const dialog = openOverview();
    const corridor = within(dialog).getByTestId('line-corridor-east');
    const trains = within(corridor).getAllByRole('button', { name: /^(P|Dg)/ });
    expect(trains.map((b) => b.textContent!.slice(2))).toEqual([
      'P 1001',
      'Dg 6701',
    ]);
    expect(trains[0].classList.contains('is-waiting')).toBe(true);
    expect(trains[0].getAttribute('aria-label')).toContain(
      'wartet am Einfahrsignal Falkenried',
    );
    expect(trains[1].classList.contains('is-running')).toBe(true);
    expect(trains[1].getAttribute('aria-label')).toContain(
      'fährt in Abschnitt 2/3',
    );
    expect(trains[0].textContent![0]).toBe('◀');
    const west = within(dialog).getByTestId('line-train-uebergabe');
    expect(west.getAttribute('aria-label')).toContain('Falkenried → Westhafen');
    expect(west.textContent![0]).toBe('▲');
  });

  it('nennt Verband und Empfänger der Übergabe, aber keine Zustellung im Durchgangszug', () => {
    const s = traffic();
    place(s, 'east', {
      consistId: 'uebergabe',
      direction: 'inbound',
      position: 6000,
      speed: 10,
    });
    place(s, 'east', {
      consistId: 'durchgangsgueterzug',
      direction: 'inbound',
      position: 1500,
      speed: 10,
    });
    renderShell(s, null);
    openOverview();
    const transfer = screen.getByTestId('line-train-uebergabe');
    fireEvent.pointerEnter(transfer);
    expect(detail().textContent).toContain('Übergabezug');
    expect(detail().textContent).toContain('Lindenau → Falkenried');
    const delivery = within(detail()).getByRole('list', { name: 'Zustellung' });
    expect(delivery.textContent).toBe('2 Wagen Rundholz fürs Sägewerk');
    expect(
      within(detail()).getByRole('list', { name: 'Verband' }).textContent,
    ).toContain('Rundholz');
    const cards = detail().querySelectorAll('.line-vehicle.is-delivery');
    expect(cards).toHaveLength(2);
    expect(cards[0].textContent).toContain('→ Sägewerk');
    expect(
      detail().querySelectorAll('.line-vehicle .vehicle-preview').length,
    ).toBeGreaterThan(0);
    const hovered = detail().textContent;
    fireEvent.pointerLeave(transfer);
    fireEvent.focus(transfer);
    expect(detail().textContent).toBe(hovered);
    fireEvent.blur(transfer);
    fireEvent.click(transfer);
    expect(detail().textContent).toBe(hovered);
    fireEvent.pointerEnter(
      screen.getByTestId('line-train-durchgangsgueterzug'),
    );
    expect(detail().textContent).toContain('Durchgangsgüterzug');
    expect(
      within(detail()).queryByRole('list', { name: 'Zustellung' }),
    ).toBeNull();
  });

  it('zeigt angebotene Züge nur als wartend beim Nachbarn', () => {
    const s = traffic();
    line(s, 'east').offers.push({ consistId: 'personenzug', granted: false });
    renderShell(s, null);
    openOverview();
    const corridor = screen.getByTestId('line-corridor-east');
    const offered = within(corridor).getByRole('list', {
      name: 'Wartet in Lindenau',
    });
    expect(
      within(offered).getByRole('button').getAttribute('aria-label'),
    ).toContain('noch nicht abgefahren');
    expect(corridor.querySelectorAll(':scope > .line-train')).toHaveLength(0);
  });

  it('zeigt in Lindenau Zusagen und Ankünfte bis zur Räumung zusammen an', () => {
    const s = createWorld();
    const east = line(s, 'east');
    const { tracks } = neighbourOf(s.network, east.id);
    east.arrivals = Array.from({ length: tracks - 1 }, (_, i) => ({
      label: 'P ' + (101 + i * 2),
      until: s.time + (i === 0 ? 1 : 200),
    }));
    east.accepted.push('c1');
    const game = renderShell(s, null);
    const load = () =>
      lineOverview(game.latest.state).find((l) => l.neighbourId === 'lindenau')!
        .load;
    expect(load()).toBe(`${tracks}/${tracks} Gleise belegt`);
    act(() =>
      game.latest.set((prev) => {
        const next = structuredClone(prev);
        arriveAtNeighbour(next, line(next, 'east'), 'c1');
        return next;
      }),
    );
    expect(load()).toBe(`${tracks}/${tracks} Gleise belegt`);
    game.run(2);
    expect(load()).toBe(`${tracks - 1}/${tracks} Gleise belegt`);
  });

  it('fordert bereitstehende Wagen erst auf Knopfdruck gemeinsam an', () => {
    const s = createWorld();
    s.time = 10 * 3600;
    const game = renderShell(s, null);
    game.run(6);
    openOverview();
    fireEvent.click(screen.getByRole('button', { name: 'Bahnhof Westhafen' }));
    const stock = within(detail()).getByRole('region', {
      name: 'Bereitstehende Wagen',
    });
    expect(game.latest.state.freight).toBeUndefined();
    fireEvent.click(within(stock).getByRole('checkbox', { name: /SSml/ }));
    fireEvent.click(
      within(stock).getByRole('button', {
        name: '2 Wagen anfordern',
      }),
    );
    expect(game.latest.state.freight?.stockIds).toHaveLength(2);
    fireEvent.click(within(stock).getByRole('checkbox', { name: /Omk/ }));
    expect(stock.textContent).toContain('bereits angefordert');
  });

  it('zeigt auf der Streckenkarte für jeden Bahnhof genau ein passendes Porträt der Fahrdienstleitung', () => {
    renderShell(startRegion('westhafen'), null);
    openOverview();
    const stations = [
      ['Großstadt', 'Leopold Brenner'],
      ['Eichenfeld', 'Martha Riedel'],
      ['Rosenburg', 'Konrad Bergmann'],
      ['Oststadt', 'Walter Neumann'],
      ['Kleinwalde', 'Gertrud Albrecht'],
      ['Falkenried', 'Hermann Seifert'],
      ['Lindenau', 'Friedrich Lehmann'],
      ['Westhafen', 'Gustav Martens'],
    ];
    const portraits = new Set<string>();
    for (const [place, name] of stations) {
      fireEvent.click(screen.getByRole('button', { name: 'Bahnhof ' + place }));
      const view = within(detail());
      const portrait = view.getByRole('img', { name }).getAttribute('src');
      expect(portrait).toBeTruthy();
      portraits.add(portrait!);
      expect(detail().textContent).toContain(name);
    }
    expect(portraits.size).toBe(stations.length);
  });
  it('zeigt die Nachbarbahnhöfe unter der Karte statt in Betriebe', () => {
    const game = renderShell(createWorld(), null);
    openOverview();
    fireEvent.click(screen.getByRole('button', { name: 'Bahnhof Lindenau' }));
    expect(heading('Lindenau')).toBeTruthy();
    expect(
      within(detail()).getByRole('region', { name: 'Bereitstehende Wagen' }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bahnhof Westhafen' }));
    expect(heading('Westhafen')).toBeTruthy();
    expect(detail().textContent).not.toContain('Gleise belegt');
    expect(detail().textContent).toContain('Wagenbedarf melden');
    expect(
      within(detail()).queryByRole('heading', { name: 'Transporte' }),
    ).toBeNull();
    expect(
      within(detail()).getByRole('region', { name: 'Bereitstehende Wagen' }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: 'Streckenübersicht schließen' }),
    );
    act(() => game.latest.ctx!.ui.panels.setIndustryDialog('lindenau'));
    expect(
      screen.queryByRole('dialog', { name: 'Betriebsübersicht' }),
    ).toBeNull();
    expect(
      screen.getByRole('dialog', { name: 'Streckenübersicht' }),
    ).toBeTruthy();
    expect(heading('Lindenau')).toBeTruthy();
  });

  it('führt vom Gesamtnetz über die Nachbarn zurück zum Dienstort', () => {
    renderShell(createWorld(), null);
    const dialog = within(openOverview());
    fireEvent.click(dialog.getByRole('button', { name: 'Gesamtnetz' }));
    expect(dialog.queryByRole('region', { name: 'Details' })).toBeNull();
    fireEvent.keyDown(dialog.getByRole('button', { name: 'Berlin' }), {
      key: 'Enter',
    });
    fireEvent.click(dialog.getByRole('button', { name: 'Bahnhof Cottbus' }));
    expect(detail().textContent).toContain('Moritzburg, 95 km');
    fireEvent.click(
      dialog.getByRole('button', { name: 'Sachsen über Moritzburg' }),
    );
    expect(
      dialog.getByRole('group', { name: 'Streckenkarte Sachsen' }),
    ).toBeTruthy();
    fireEvent.click(
      dialog.getByRole('button', { name: 'Zu meinem Dienstort' }),
    );
    expect(detail().textContent).toContain('Hier versiehst du deinen Dienst');
  });

  it('meldet für Bahnhöfe ohne eigene Strecke keine Züge', () => {
    renderShell(createWorld(), null);
    openOverview();
    fireEvent.click(screen.getByRole('button', { name: 'Bahnhof Rosenburg' }));
    expect(detail().textContent).toContain('keine Zugmeldungen');
    expect(detail().textContent).not.toContain('Gleise belegt');
  });

  it('blendet die Karte für die Ortsinfos aus und beim Dienstort wieder ein', () => {
    renderShell(createWorld(), null);
    const dialog = within(openOverview());
    const map = () => dialog.queryByRole('group', { name: /^Streckenkarte/ });
    const hide = () =>
      dialog.queryByRole('button', { name: 'Karte ausblenden' });
    fireEvent.click(dialog.getByRole('button', { name: 'Bahnhof Lindenau' }));
    fireEvent.click(hide()!);
    expect(map()).toBeNull();
    expect(heading('Lindenau')).toBeTruthy();
    fireEvent.click(dialog.getByRole('button', { name: 'Karte einblenden' }));
    expect(map()).toBeTruthy();
    fireEvent.click(hide()!);
    fireEvent.click(
      dialog.getByRole('button', { name: 'Zu meinem Dienstort' }),
    );
    expect(map()).toBeTruthy();
  });
});
