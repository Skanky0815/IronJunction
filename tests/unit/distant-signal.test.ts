import { heightOffset } from '../../src/rendering/modular/assembly';
import { signalLift } from '../../src/rendering/signal-placement';
import { describe, expect, it } from 'vitest';
import { distantMovingParts } from '../../src/rendering/distant-signal-disc';
import { distantGlassParts } from '../../src/rendering/distant-signal-glasses';
import {
  DISTANT_CENTER,
  DISTANT_DISC_Y,
  DISTANT_RADIUS,
  DISTANT_LAMPS,
} from '../../src/rendering/distant-signal-model';
import {
  advanceDistant,
  distantMotion,
  DISTANT_DURATION,
} from '../../src/rendering/distant-signal-motion';
import {
  distantHead,
  distantPolygons,
} from '../../src/rendering/distant-signal-projection';
import {
  distantSignalPlacement,
  signalHeadPoint,
} from '../../src/rendering/signal-placement';
import { createWorld } from '../../src/simulation/world';

describe('abgenommenes Formvorsignal', () => {
  it('klappt die starre Scheibe um 90 Grad nach hinten um dieselbe Achse', () => {
    for (const angle of [0, Math.PI / 4, Math.PI / 2]) {
      const part = distantMovingParts(angle).find(
        (p) => p.id === 'folding-disc',
      )!;
      const back = part.shapes[0];
      if (back.kind !== 'surface') throw Error('Scheibenfläche fehlt');
      for (const p of back.points)
        expect(
          Math.hypot(p.x, p.y - DISTANT_DISC_Y, p.z - DISTANT_CENTER),
        ).toBeCloseTo(DISTANT_RADIUS, 8);
      const high = back.points.find((p) => p.y < DISTANT_DISC_Y - 0.6);
      if (angle === Math.PI / 2) {
        expect(high).toBeDefined();
        expect(
          Math.max(...back.points.map((p) => p.z)) -
            Math.min(...back.points.map((p) => p.z)),
        ).toBeCloseTo(0);
      }
    }
  });
  it('führt das passende Farbglas in beiden Endlagen vor dieselbe feste Laterne', () => {
    for (const angle of [0, Math.PI / 2]) {
      distantGlassParts(angle).forEach((part, i) => {
        const anchor = part.anchors![angle === 0 ? 'yellow' : 'green'];
        expect(anchor.x).toBeCloseTo(DISTANT_LAMPS[i].x);
        expect(anchor.y).toBeCloseTo(DISTANT_LAMPS[i].y);
        expect(anchor.z).toBeCloseTo(DISTANT_LAMPS[i].z);
      });
    }
  });
  it('übernimmt Stellungswechsel ohne Winkelsprung und zeigt bei Laden oder reduzierter Bewegung die bestätigte Stellung', () => {
    const motion = distantMotion(false);
    for (let i = 0; i < 4; i++) advanceDistant(motion, true, 0.05);
    const before = motion.angle;
    expect(before).toBeGreaterThan(0);
    advanceDistant(motion, false, 0);
    expect(motion.angle).toBe(before);
    advanceDistant(motion, true, 0, true);
    expect(motion.angle).toBe(Math.PI / 2);
    expect(motion.elapsed).toBe(DISTANT_DURATION);
    expect(distantMotion(true).angle).toBe(Math.PI / 2);
  });
  it('richtet die Scheibe auf beiden Strecken zum anfahrenden Zug aus, auch bei umgekehrter Gleisrichtung', () => {
    const n = createWorld().network;
    for (const signal of n.signals.filter((s) => s.kind === 'distant')) {
      const p = distantSignalPlacement(n, signal);
      const face = distantHead(p.yaw);
      const travelX = Math.cos(p.ground.angle) * signal.position.direction;
      expect(face.x * travelX, signal.id).toBeLessThan(0);
    }
  });
  it('teilt endliche Projektionen und den Scheibenanker mit Karte, Auswahl und Handbuch', () => {
    const n = createWorld().network;
    for (const signal of n.signals.filter((s) => s.kind === 'distant')) {
      const p = distantSignalPlacement(n, signal),
        head = distantHead(p.yaw);
      const up = heightOffset(signalLift(n, signal));
      expect(signalHeadPoint(n, signal)).toEqual({
        x: p.ground.x + head.x + up.x,
        y: p.ground.y + head.y + up.y,
      });
    }
    for (const yaw of [-Math.PI / 3, 0, Math.PI / 3])
      for (const clear of [false, true]) {
        const polygons = distantPolygons(clear, yaw);
        expect(polygons.length).toBeGreaterThan(100);
        expect(polygons.every((p) => p.points.every(Number.isFinite))).toBe(
          true,
        );
      }
  });
});
