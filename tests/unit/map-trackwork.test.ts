import { slipSwitchIds } from '../../src/rendering/tracks/slip/slip-map-frame';
import { mechanicalDriveLanternAnchor } from '../../src/rendering/tracks/mechanical-drive-model';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { mapTurnoutSleepers } from '../../src/rendering/tracks/map-turnout-sleepers';
import { sleeperBandBoundaries } from '../../src/rendering/tracks/map-sleeper-boundaries';
import { ordinarySleeperRuns } from '../../src/rendering/tracks/map-sleeper-runs';
import { turnoutEquipmentAnchors } from '../../src/rendering/tracks/turnout-anchors';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import { stretcherModel } from '../../src/rendering/tracks/stretcher-model';
import { outward } from '../../src/simulation/trackwork';
import { SLEEPER } from '../../src/rendering/tracks/sleeper-model';

const network = createWorld().network;

describe('Gleisgrafik auf dem echten Netz', () => {
  it('setzt hinter das letzte gemeinsame Schwellenpaar genau eine Einzelschwelle je Ast', () => {
    const slips = slipSwitchIds(network);
    const crowded = (id: string) => {
      const e = network.edges[id];
      return (
        e.geometry.length < 80 &&
        network.switches.some(
          (x) =>
            x.branches.includes(id) &&
            (x.nodeId === e.from || x.nodeId === e.to),
        ) &&
        network.switches.filter((x) => x.branches.includes(id)).length > 1
      );
    };
    for (const sw of network.switches.filter(
      (x) => !slips.has(x.id) && !x.branches.some(crowded),
    )) {
      const plan = mapTurnoutSleepers(network, sw);
      const shared = plan.filter((s) => Object.keys(s.contacts).length === 2);
      const pair = shared.slice(-2);
      expect(
        pair.map((s) => s.paired),
        sw.id,
      ).toEqual([true, true]);
      expect(pair[1].station - pair[0].station).toBeCloseTo(
        SLEEPER.width + SLEEPER.pairGap,
      );
      for (const id of sw.branches) {
        const end = plan.filter(
          (s) => Object.keys(s.contacts).length === 1 && id in s.contacts,
        );
        expect(
          end.map((s) => s.paired),
          `${sw.id}:${id}`,
        ).toEqual([false]);
        expect(
          Math.abs(end[0].contacts[id] - pair[1].contacts[id]),
        ).toBeCloseTo(SLEEPER.spacing);
      }
    }
  });

  it('liefert für jede Weiche endliche, ausreichend lange Schwellen mit eindeutigen Kennungen', () => {
    for (const sw of network.switches) {
      const sleepers = mapTurnoutSleepers(network, sw);
      expect(sleepers.length, sw.id).toBeGreaterThan(0);
      expect(new Set(sleepers.map((s) => s.id)).size).toBe(sleepers.length);
      for (const s of sleepers) {
        expect(
          [s.point.x, s.point.y, s.yaw, s.low, s.high, ...s.seats].every(
            Number.isFinite,
          ),
          sw.id,
        ).toBe(true);
        expect(s.high - s.low).toBeGreaterThanOrEqual(SLEEPER.length - 1e-8);
        expect(
          s.seats.every(
            (seat) => seat - 0.23 >= s.low && seat + 0.23 <= s.high,
          ),
        ).toBe(true);
      }
    }
  });

  it('hält die gemeinsamen Weichenbereiche von normalen Schwellen und Streckendoppelschwellen frei', () => {
    const plans = new Map(
      network.switches.map((sw) => [sw.id, mapTurnoutSleepers(network, sw)]),
    );
    const ranges = sleeperBandBoundaries(network, plans);
    for (const edge of Object.values(network.edges)) {
      const { runs, joints } = ordinarySleeperRuns(
        edge.geometry.length,
        ranges[edge.id],
      );
      for (const run of runs) {
        expect(run.low).toBeGreaterThanOrEqual(0);
        expect(run.high).toBeLessThanOrEqual(edge.geometry.length);
        for (
          let d = run.origin + run.spacing / 2;
          d < run.high;
          d += run.spacing
        )
          expect(
            ranges[edge.id].some((r) => d > r.low && d < r.high),
            edge.id,
          ).toBe(false);
      }
      for (const d of joints)
        expect(
          ranges[edge.id].some((r) => d > r.low - 1 && d < r.high + 1),
          edge.id,
        ).toBe(false);
    }
  });

  it('setzt Laternen auf den gemeinsamen Anker und hält Anschlusspunkte über beide Stellungen fest', () => {
    const slips = slipSwitchIds(network);
    for (const sw of network.switches.filter((x) => !slips.has(x.id)))
      for (const side of ['left', 'right'] as const) {
        const a = turnoutEquipmentAnchors(network, sw, side);
        const b = turnoutEquipmentAnchors(
          network,
          {
            ...sw,
            active:
              sw.active === sw.branches[0] ? sw.branches[1] : sw.branches[0],
          },
          side,
        );
        expect(a).toEqual(b);
        const p = outward(network.edges[sw.branches[0]], sw.nodeId, 0);
        const rod = stretcherModel(network, sw, 0, side);
        const across =
          -(rod.driveAnchor.x - p.x) * Math.sin(p.angle) +
          (rod.driveAnchor.y - p.y) * Math.cos(p.angle);
        expect(across * (side === 'left' ? -1 : 1)).toBeGreaterThan(1.3);
        const placement = switchLanternPlacement(network, sw);
        const equipment = turnoutEquipmentAnchors(network, sw);
        const anchor = sw.hand
          ? equipment.lantern
          : mechanicalDriveLanternAnchor(network, sw, equipment.side);
        expect(placement.ground).toEqual({ x: anchor.x, y: anchor.y });
      }
  });
  it('setzt das Band im gleichen Abstand nach der letzten Weichenschwelle fort', () => {
    const end = 4.55;
    const run = ordinarySleeperRuns(40, [{ low: 0, high: end }]).runs[0];
    const first = run.origin + run.spacing / 2;
    expect(first - end).toBeCloseTo(run.spacing);
    expect(run.spacing).toBeGreaterThan(0.6);
    expect(run.spacing).toBeLessThan(0.7);
  });
});
