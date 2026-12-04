import { wireKit } from '../../src/rendering/tracks/wire-transmission-kit';
import { describe, expect, it } from 'vitest';
import {
  wireTransmissionRuns,
  WIRE_CORNER,
} from '../../src/rendering/tracks/wire-transmission-model';
import { wireTransmissionParts } from '../../src/rendering/tracks/wire-transmission-parts';
import { mechanicalDriveModel } from '../../src/rendering/tracks/mechanical-drive-model';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';
import { placeAssembly } from '../../src/rendering/modular/assembly';

describe('Doppeldrahtzug an der einfachen Weiche', () => {
  it('hält die Anschlusswege bei offener und geschlossener Umlenkung identisch', () => {
    const closed = wireKit('corner', 0.6),
      open = wireKit('corner-open', 0.6);
    expect(closed.runs).toEqual(open.runs);
    expect(closed.parts.some((p) => p.id === 'wire-corner-cover')).toBe(true);
    expect(open.parts.some((p) => p.id === 'wire-corner-cover')).toBe(false);
  });
  it('beginnt exakt an beiden festen Geräteanschlüssen in beiden Antriebsseiten und Endlagen', () => {
    for (const active of [false, true])
      for (const side of ['left', 'right'] as const) {
        const n = turnoutStudyNetwork(-1, active);
        const model = mechanicalDriveModel(n, n.switches[0], side, null);
        const runs = wireTransmissionRuns();
        for (const [i, port] of [
          model.anchors.wireIn,
          model.anchors.wireOut,
        ].entries())
          for (const axis of ['x', 'y', 'z'] as const)
            expect(runs[i].points[0][axis]).toBeCloseTo(port[axis], 10);
        expect(runs[0].points.at(-1)!.x).toBeGreaterThan(
          runs[1].points.at(-1)!.x,
        );
      }
  });

  it('führt beide Drähte tangential und mit eigenem Radius durch die Viertelkreise', () => {
    for (const run of wireTransmissionRuns()) {
      const arc = run.points.slice(1, -1),
        start = arc[0],
        end = arc.at(-1)!;
      expect(start.y).toBeCloseTo(run.points[0].y);
      expect(end.x).toBeCloseTo(run.points.at(-1)!.x);
      for (const p of arc) {
        expect(
          Math.hypot(p.x - WIRE_CORNER.x, p.y - WIRE_CORNER.y),
        ).toBeCloseTo(run.radius, 9);
        expect(p.z).toBe(run.height);
      }
      const first = arc[1],
        before = arc.at(-2)!;
      expect(
        (first.x - start.x) / Math.hypot(first.x - start.x, first.y - start.y),
      ).toBeGreaterThan(0.999);
      expect(
        (end.y - before.y) / Math.hypot(end.x - before.x, end.y - before.y),
      ).toBeGreaterThan(0.999);
    }
  });

  it('hält Halter und Anschlüsse fest und dreht die Umlenkrollen gegenläufig', () => {
    const a = wireTransmissionParts(0),
      b = wireTransmissionParts(1);
    expect(a.map((p) => p.id)).toEqual(b.map((p) => p.id));
    const placed = placeAssembly({ id: 'wire-test', parts: b }, {});
    expect(placed.length).toBe(b.length);
    for (let i = 0; i < a.length; i++) expect(a[i].origin).toEqual(b[i].origin);
    const wheels = b.filter((p) => p.id.startsWith('wire-corner-wheel:'));
    expect(wheels[0].yaw! * wheels[1].yaw!).toBeLessThan(0);
    expect(
      placed.every((p) =>
        [p.position.x, p.position.y, p.position.z, p.angle].every(
          Number.isFinite,
        ),
      ),
    ).toBe(true);
  });
});
