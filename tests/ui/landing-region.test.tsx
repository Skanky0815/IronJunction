import { afterEach, expect, it } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { Board, previewPlan } from '../../src/site/landing/region/Board';
import { clockMinutes } from '../../src/ui/app/derive';
import { tonnes } from '../../src/site/landing/region/production';
import { departure, position, scene } from '../../src/site/landing/region/plan';
import { passengerPlan } from '../../src/simulation/passenger-plan';
import { lineId } from '../../src/levels/network/station-graph';

afterEach(cleanup);

const plan = previewPlan();
function open() {
  render(<Board plan={plan} visible={false} />);
  return within(
    screen.getByRole('group', { name: 'Streckenkarte Falkenried' }),
  );
}
const pick = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }));

it('bildet jede Teilstrecke des Tagesplans auf einer Kante der Spielkarte ab', () => {
  const paths = passengerPlan(plan.start).flatMap((d) => d.runs);
  expect(plan.passengers).toBe(paths.length);
  expect(plan.runs.some((run) => run.label.startsWith('Dg '))).toBe(true);
  expect(plan.runs.some((run) => run.label.startsWith('Üb '))).toBe(true);
  for (const run of [...plan.runs, plan.mill.run]) {
    for (const [i, to] of run.calls.slice(1).entries()) {
      const from = run.calls[i];
      const edge = scene.lines.find(
        (line) => line.id === lineId(from.id, to.id),
      );
      expect(edge?.sections).toBeGreaterThan(0);
      const time = (from.departure! + to.arrival!) / 2;
      expect(position(run, time)).toMatchObject({
        from: from.id,
        to: to.id,
        fraction: 0.5,
        waiting: false,
      });
    }
  }
});

it('trennt Spielorte, Nachbarn und Bezirke und zeigt die Werte des angewählten Ortes', () => {
  const map = open();
  expect(
    map.getAllByRole('button', { name: /· Spielbarer Bahnhof$/ }),
  ).toHaveLength(3);
  expect(
    map.getAllByRole('button', { name: /· Bahnhof im Fahrplan$/ }),
  ).toHaveLength(5);
  expect(map.getAllByRole('button', { name: /· Nachbarbezirk$/ })).toHaveLength(
    2,
  );
  pick('Wirtschaft');
  expect(
    screen.getByRole('row', { name: /Schnittholz/ }).textContent,
  ).toContain('30 t');
  pick('Lokdienst');
  expect(screen.getByText('Lokomotiven gesamt')).toBeTruthy();
  pick('Lindenau · Bahnhof im Fahrplan');
  expect(screen.queryByRole('link', { name: /Dienst in/ })).toBeNull();
  pick('Westmark · Nachbarbezirk');
  expect(screen.queryByRole('button', { name: 'Wirtschaft' })).toBeNull();
});

it('springt aus dem Fahrplan zum örtlichen Abfahrtszeitpunkt', () => {
  const map = open();
  const row = screen.getAllByRole('button', { name: /^\d\d:\d\d P \d+ / })[0];
  const time = row.querySelector('time')!.textContent;
  const label = row.querySelector('b')!.textContent!;
  fireEvent.click(row);
  expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe(time);
  expect(
    map.getByRole('button', { name: new RegExp('^' + label + ',') }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'Zeitraffer starten' }),
  ).toBeTruthy();
});

it('rechnet den Engpass getrennt vom Startbestand und erlaubt die Wiederholung', () => {
  open();
  const { before, after, run } = plan.mill;
  pick(/Was, wenn das Holz/);
  expect(screen.getByText(tonnes(before))).toBeTruthy();
  pick('Rundholz aus Lindenau holen');
  expect(
    screen.getByText(new RegExp('Abfahrt um ' + clockMinutes(departure(run)))),
  ).toBeTruthy();
  pick(/Zum nächsten Schnitt/);
  expect(after - before).toBeCloseTo(1.5);
  expect(screen.getByText(tonnes(after))).toBeTruthy();
  pick('Noch einmal vergleichen');
  expect(screen.queryByText(tonnes(after))).toBeNull();
  expect(
    plan.stocks.falkenried.find((row) => row.commodity === 'Rundholz')!
      .amounts[0],
  ).toBeGreaterThan(plan.mill.input);
});
