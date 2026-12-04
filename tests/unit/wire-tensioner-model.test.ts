import { describe, expect, it } from 'vitest';
import {
  tensionerRollers,
  tensionerWirePath,
  TENSIONER_RADIUS,
} from '../../src/rendering/tracks/wire-tensioner-model';
import { tensionedWireRuns } from '../../src/rendering/tracks/wire-tensioner-kit';
import { tensionerParts } from '../../src/rendering/tracks/wire-tensioner-parts';
import {
  wireTransmissionRuns,
  WIRE_RADII,
} from '../../src/rendering/tracks/wire-transmission-model';

describe('Einzelspannwerk', () => {
  it('führt jeden Draht in seiner Rollenebene exakt um beide Rollen', () => {
    for (const index of [0, 1]) {
      const path = tensionerWirePath(index);
      const contacts = tensionerRollers(index).map((center) => {
        const arc = path.filter(
          (p) =>
            Math.abs(
              Math.hypot(p.y - center.y, p.z - center.z) - TENSIONER_RADIUS,
            ) < 1e-10,
        );
        expect(arc.length).toBeGreaterThan(2);
        expect(arc.every((p) => p.x === center.x)).toBe(true);
        return arc;
      });
      const upperExit = contacts[0].at(-1)!;
      const lowerEntry = contacts[1][0];
      expect(upperExit.x).toBeCloseTo(lowerEntry.x);
      expect(upperExit.y).toBeCloseTo(lowerEntry.y);
      expect(upperExit.z).toBeGreaterThan(lowerEntry.z);
      const entry = path[0],
        tangent = contacts[0][0];
      const center = tensionerRollers(index)[0];
      expect(
        (entry.y - tangent.y) * (tangent.y - center.y) +
          (entry.z - tangent.z) * (tangent.z - center.z),
      ).toBeCloseTo(0, 10);
    }
  });

  it('erhält Geräteanschlüsse und Leitungshöhen vor und hinter dem Spannwerk', () => {
    const base = wireTransmissionRuns();
    tensionedWireRuns().forEach((run, i) => {
      expect(run.points[0]).toEqual(base[i].points[0]);
      expect(run.points.at(-1)).toEqual({
        x: -6.3,
        y: 1.8 + WIRE_RADII[i],
        z: base[i].height,
      });
      expect(run.points.every((p) => p.z >= base[i].height - 1e-10)).toBe(true);
    });
  });

  it('hält Gestell und Gewichte fest, während die Rollen mit der Umstellung drehen', () => {
    const a = tensionerParts(0),
      b = tensionerParts(1);
    expect(a.map((p) => p.id)).toEqual(b.map((p) => p.id));
    a.forEach((p, i) => {
      expect(p.origin).toEqual(b[i].origin);
      if (p.id.startsWith('tensioner-wheel:'))
        expect(p.shapes).not.toEqual(b[i].shapes);
      else expect(p).toEqual(b[i]);
    });
  });
});
