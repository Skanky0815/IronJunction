import { leverOf } from '../../src/shared/coupled-switches';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/levels/catalog';
import { PointsLeverBank } from '../../src/ui/interlocking/PointsLeverBank';
import { startStation } from '../../src/simulation/district';
import { signalDesignation } from '../../src/shared/signal-labels';
import { switchNumber } from '../../src/shared/switch-labels';
import { TrackPlan } from '../../src/ui/interlocking/plan/TrackPlan';

function center(t: Element) {
  const transform = t.parentElement!.getAttribute('transform')!;
  return transform.slice(10, -1).split(' ').map(Number);
}

function checkSpacing(plan: HTMLElement) {
  const marks = Array.from(plan.querySelectorAll('.plan-position'), center);
  for (const [index, [x, y]] of marks.entries()) {
    for (const [sx, sy] of marks.slice(index + 1))
      expect(Math.hypot(sx - x, sy - y)).toBeGreaterThan(17);
  }
}

function signOnBranch(
  plan: HTMLElement,
  number: string,
  edge: string,
  forward: boolean,
) {
  const track = plan.querySelector(`polyline[data-edge="${edge}"]`)!;
  const points = track
    .getAttribute('points')!
    .split(' ')
    .map((p) => p.split(',').map(Number));
  if (!forward) points.reverse();
  const [[x, y], [endX, endY]] = points;
  const group = plan.querySelector(
    `g[aria-label="Weiche ${number}"]:has(circle[cx="${x}"][cy="${y}"])`,
  )!;
  const labels = Array.from(group.querySelectorAll('.plan-position')).filter(
    (t) => {
      const [sx, sy] = center(t);
      const distance =
        Math.hypot(sx - x, sy - y) + Math.hypot(endX - sx, endY - sy);
      return Math.abs(distance - Math.hypot(endX - x, endY - y)) < 0.001;
    },
  );
  expect(labels, `Weiche ${number}, Gleis ${edge}`).toHaveLength(1);
  return labels[0].textContent;
}

it.each(stationKeys)('zeigt alle örtlichen Weichen und Signale in %s', (id) => {
  const state = startStation(id, false);
  const { network, switchDefaults } = state;
  for (const box of network.interlockings) {
    const view = render(
      <TrackPlan box={box} network={network} switchDefaults={switchDefaults} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Gleisplan' }));
    const plan = screen.getByRole('img', { name: 'Gleisplan ' + box.name });
    const labels = Array.from(
      plan.querySelectorAll('text'),
      (t) => t.textContent,
    );
    const switches = network.switches.filter((sw) =>
      box.switchIds.includes(sw.id),
    );
    checkSpacing(plan);
    const ink = plan.innerHTML;
    for (const branch of [0, 1]) {
      for (const sw of switches) sw.active = sw.branches[branch];
      const bank = render(
        <PointsLeverBank
          state={state}
          switches={switches}
          command={() => {}}
          onHover={() => {}}
        />,
      );
      for (const sw of switches) {
        const number = switchNumber(network, sw.id);
        const lever = bank.container.querySelector(
          `button[data-guide="switch-${leverOf(network, sw.id)}"]`,
        )!;
        expect(lever.getAttribute('aria-label')).toBe(
          `Hebel ${box.id} · ${number} umlegen`,
        );
        const sign = signOnBranch(
          plan,
          number,
          sw.active,
          network.edges[sw.active].from === sw.nodeId,
        );
        expect(sign).toBe(branch === 0 ? '+' : '−');
        expect(lever.getAttribute('aria-pressed')).toBe(String(sign === '−'));
        expect(lever.getAttribute('title')).toContain(`(${sign})`);
      }
      bank.unmount();
      view.rerender(
        <TrackPlan
          box={box}
          network={network}
          switchDefaults={switchDefaults}
        />,
      );
      expect(plan.innerHTML).toBe(ink);
    }
    const signals = network.signals.filter(
      (s) => s.kind !== 'distant' && s.interlockingId === box.id,
    );
    for (const signal of signals)
      expect(labels.flatMap((l) => l?.split(' · '))).toContain(
        signalDesignation(network, signal),
      );
    expect(plan.querySelector('button, a, [tabindex]')).toBeNull();
    view.unmount();
  }
});
