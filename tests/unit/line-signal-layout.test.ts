import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  EAST_ACCESS_LENGTH,
  LINE_LAYOUT as L,
  WEST_ACCESS_LENGTH,
} from '../../src/simulation/world-line-layout';
import { KMH, SERVICE_BRAKE } from '../../src/simulation/speed-profile';
import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';
import type { TrackPosition } from '../../src/shared/types';

const { network } = createWorld();
const LINES = {
  west: { access: 'west', line: 'lead', length: WEST_ACCESS_LENGTH },
  east: { access: 'east', line: 'approachEast', length: EAST_ACCESS_LENGTH },
} as const;

function fromSwitch(p: TrackPosition) {
  if (p.edgeId === 'west') return WEST_ACCESS_LENGTH - p.distance;
  if (p.edgeId === 'lead') return WEST_ACCESS_LENGTH + p.distance;
  if (p.edgeId === 'east') return p.distance;
  if (p.edgeId === 'approachEast') return EAST_ACCESS_LENGTH + p.distance;
  return null;
}

function inbound(p: TrackPosition) {
  return p.edgeId === 'west' ? p.direction === 1 : p.direction === -1;
}

function side(p: TrackPosition) {
  return ['west', 'lead'].includes(p.edgeId) ? 'west' : 'east';
}

const lineSignals = network.signals.filter(
  (s) => fromSwitch(s.position) !== null && s.kind !== 'ground',
);

describe('Signalfolge auf den Strecken nach Westhafen und Lindenau', () => {
  it('stellt jedes Vorsignal 700 m vor sein Hauptsignal in dessen Fahrtrichtung', () => {
    const distants = lineSignals.filter((s) => s.kind === 'distant');
    expect(distants.map((s) => s.id).sort()).toEqual(
      ['Va', 'Vbk1', 'Vbk2', 'Vbkw1', 'Vbkw2', 'Vn'].sort(),
    );
    for (const d of distants) {
      const main = network.signals.find((s) => s.id === d.distantFor)!;
      expect(side(main.position), d.id).toBe(side(d.position));
      expect(inbound(main.position), d.id).toBe(inbound(d.position));
      const gap = fromSwitch(d.position)! - fromSwitch(main.position)!;
      expect(inbound(d.position) ? gap : -gap, d.id).toBeCloseTo(
        L.entryDistant - L.entry,
        6,
      );
    }
  });

  it('führt einfahrend Blockvorsignal, Blocksignal, Vorsignal, Einfahrsignal und Rangierhalt in dieser Reihenfolge', () => {
    for (const lineId of Object.keys(LINES) as (keyof typeof LINES)[]) {
      const order = lineSignals
        .filter((s) => side(s.position) === lineId && inbound(s.position))
        .sort((a, b) => fromSwitch(b.position)! - fromSwitch(a.position)!)
        .map((s) => s.id.replace(/\d|kw|k/g, '').replace(/^V[a-z]*/, 'V'));
      expect(order, lineId).toEqual([
        'V',
        'B',
        'V',
        lineId === 'west' ? 'A' : 'N',
      ]);
    }
    const west = network.stopMarkers.find((m) => m.id === 'Ra-W')!;
    expect(fromSwitch(west.position)).toBe(L.shuntLimit);
    expect(L.entry - L.shuntLimit).toBeGreaterThanOrEqual(100);
  });

  it('lässt Zügen mit Wagen und Fahrten bis 105 km/h vor jedem angekündigten Hauptsignal den vollen Bremsweg', () => {
    const warning = L.entryDistant - L.entry;
    for (const kmh of [65, 105]) {
      const v = kmh * KMH;
      expect(v ** 2 / (2 * SERVICE_BRAKE) + SIGNAL_STOP_DISTANCE).toBeLessThan(
        warning,
      );
    }
  });
});
