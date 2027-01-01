import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { districtPreview } from '../../src/test-levels/regional-freight';
import { regionalSnapshot } from '../../src/workers/regional-reports';
import { networkTrains } from '../../src/simulation/network-calls';
import { lineOverview } from '../../src/ui/line-overview/line-overview-view';
import { DISTRICT_SCENE } from '../../src/ui/line-overview/map-scene';
import { renderShell } from './harness';

afterEach(cleanup);

it('zeigt den Dg auf der Bezirksstrecke mit Wagen und bei der Weiterfahrt unter gleicher Kennung', () => {
  const region = districtPreview();
  const s = region.home.state;
  const trains = () =>
    lineOverview(regionalSnapshot(s, region)).flatMap((l) => l.trains);
  const west = () => trains().find((t) => t.label === 'Dg 6102')!;
  const id = west().consistId;
  expect(west().fromHome).toBe(0);
  s.time += 180;
  expect(west().fromHome).toBeCloseTo(0.5);
  s.time += 181;
  expect(west().consistId).toBe(id);
  expect(west().fromHome).toBeLessThan(0.01);
  renderShell(regionalSnapshot(s, region), null);
  fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
  fireEvent.click(screen.getByTestId('line-train-' + id));
  const details = within(screen.getByRole('region', { name: 'Details' }));
  expect(
    within(details.getByRole('list', { name: 'Verband' })).getAllByRole(
      'listitem',
    ),
  ).toHaveLength(29);
});

it('führt Eichenfeld nur über die Stichbahn und markiert alle vier Abschnitte', () => {
  const region = districtPreview(true);
  const s = region.home.state;
  const links = DISTRICT_SCENE.lines.filter((l) =>
    l.id.split('~').includes('eichenfeld'),
  );
  expect(links).toMatchObject([
    { id: 'eichenfeld~grossstadt', sections: 4, kilometers: 11 },
  ]);
  const calls = networkTrains(s).filter((t) =>
    t.calls.some((c) => c.id === 'eichenfeld'),
  );
  expect(calls.slice(0, 2).map((t) => t.route)).toEqual([
    'Großstadt → Eichenfeld',
    'Eichenfeld → Großstadt',
  ]);
  expect(
    calls.every(
      (t) => t.calls.length === 2 && t.calls.some((c) => c.id === 'grossstadt'),
    ),
  ).toBe(true);
  s.time = 8 * 3600 + 20 * 60;
  renderShell(regionalSnapshot(s, region), null);
  fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
  const map = screen.getByRole('group', { name: /Streckenkarte/ });
  expect(
    map.querySelectorAll(
      '[data-sections="eichenfeld~grossstadt"] .line-block-mark',
    ),
  ).toHaveLength(3);
  expect(
    within(map).getByRole('button', {
      name: /P 1002, Großstadt → Eichenfeld.*Abschnitt 2\/4/,
    }),
  ).toBeTruthy();
  expect(within(map).queryByRole('button', { name: /Dg 6112/ })).toBeNull();
});

it('führt Tal- und Waldbahn in beiden Richtungen über Westhafen und hält den Anschluss in Lindenau', () => {
  const region = districtPreview();
  const rows = networkTrains(region.home.state);
  const stops = (number: number) =>
    rows.find((r) => r.number === number)!.calls;
  for (const n of [1202, 1402]) {
    const out = stops(n);
    expect(out.slice(0, 3).map((c) => c.id)).toEqual([
      'grossstadt',
      'westhafen',
      'rosenburg',
    ]);
    expect(out[1].departure! - out[1].arrival!).toBe(120);
    const back = stops(n + 1);
    expect(back.slice(-3).map((c) => c.id)).toEqual([
      'rosenburg',
      'westhafen',
      'grossstadt',
    ]);
    expect(back.at(-2)!.departure! - back.at(-2)!.arrival!).toBe(120);
  }
  expect(stops(1202)[0].departure).toBe(8 * 3600);
  expect(stops(1202)[2].arrival).toBe(8 * 3600 + 13 * 60);
  expect(stops(1402)[3].departure).toBe(9 * 3600 + 17 * 60);
  expect(
    DISTRICT_SCENE.lines.some((l) => l.id === 'grossstadt~rosenburg'),
  ).toBe(false);
});

it('zeigt den Tagesbedarf der Talbahn und ihre Dienstpausen in Westhafen', () => {
  const region = districtPreview();
  renderShell(regionalSnapshot(region.home.state, region), null);
  fireEvent.click(screen.getByRole('button', { name: 'Fahrplan' }));
  fireEvent.click(screen.getByRole('tab', { name: 'Zugläufe im Netz' }));
  fireEvent.click(screen.getByText(/Lokbedarf im Reiseverkehr · 18 Umläufe/));
  fireEvent.click(
    screen.getByText(/Westhafen · 2 Loks · 2240 kg Kohle · 17920 l Wasser/),
  );
  const table = within(
    screen.getByRole('table', { name: 'Lokbedarf Westhafen' }),
  );
  expect(
    table.getByRole('row', { name: /T 11.*140 km.*11:44–12:50/ }),
  ).toBeTruthy();
  expect(
    table.getByRole('row', { name: /T 12.*84 km.*17:12–18:10/ }),
  ).toBeTruthy();
});

it('zeigt den Bw-Bedarf und die drei gebündelten Übergaben ab Westhafen', () => {
  const region = districtPreview();
  renderShell(regionalSnapshot(region.home.state, region), null);
  fireEvent.click(screen.getByRole('button', { name: 'Fahrplan' }));
  fireEvent.click(screen.getByRole('tab', { name: 'Zugläufe im Netz' }));
  fireEvent.click(screen.getByText(/Lokbedarf je Bw · 27 Loks im Bezirk/));
  fireEvent.click(screen.getByText(/Westhafen · 9 Loks/));
  const roster = within(
    screen.getByRole('table', { name: 'Dienste Westhafen' }),
  );
  expect(roster.getAllByRole('row', { name: /Güterzug/ })).toHaveLength(3);
  expect(roster.getByText(/Üb Rosenburg → Lindenau → Kleinwalde/)).toBeTruthy();
  expect(roster.getByText(/Üb Großstadt → Eichenfeld/)).toBeTruthy();
  expect(roster.getByText(/Üb Oststadt/)).toBeTruthy();
});
