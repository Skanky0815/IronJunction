import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  SLEEPER,
  sleeperParts,
} from '../../src/rendering/tracks/sleeper-model';

describe('Schwellenauflager', () => {
  it.each([0, Math.PI / 2, Math.PI, -Math.PI / 3])(
    'hält beide Schienenauflager bei Drehung %s auf Spurweite',
    (yaw) => {
      const parts = sleeperParts(true, yaw);
      for (const id of ['timber-a', 'timber-b']) {
        const a = assemblyAnchor(parts, id, 'leftRail')!;
        const b = assemblyAnchor(parts, id, 'rightRail')!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(SLEEPER.gauge);
        expect(
          (b.x - a.x) * Math.cos(yaw) + (b.y - a.y) * Math.sin(yaw),
        ).toBeCloseTo(0);
        expect(a.z).toBe(b.z);
      }
    },
  );

  it('lässt zwischen den beiden Hölzern eine echte Fuge ohne Überschneidung', () => {
    const timbers = sleeperParts(true).filter((p) =>
      p.id.startsWith('timber-'),
    );
    const rightEdge = timbers[0].position.x + SLEEPER.width / 2;
    const leftEdge = timbers[1].position.x - SLEEPER.width / 2;
    expect(leftEdge - rightEdge).toBeCloseTo(SLEEPER.pairGap);
    expect(
      timbers.every((p) => p.anchors?.leftRail && p.anchors.rightRail),
    ).toBe(true);
  });
});
