import { expect, it } from 'vitest';
import { placedPw3Parts } from '../../src/rendering/pw3-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { pw3BodyPoint } from '../../src/rendering/pw3-body-taper';
import { PW3 } from '../../src/rendering/pw3-spec';
import { point } from '../../src/rendering/modular/assembly';
import { vehiclePoses } from '../../src/simulation/track';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';

it('preserves buffers and right-side crew anchors through curves and both orientations', () => {
  for (const angle of [0, Math.PI / 4, Math.PI, Math.PI * 1.25]) {
    const parts = placedPw3Parts(angle),
      anchors = parts.find((p) => p.id === 'pw3')!.anchors!;
    expect(
      Object.keys(anchors).filter((k) => k.startsWith('tail:')),
    ).toHaveLength(4);
    expect(parts.some((p) => p.id === 'pw3:low-end-fittings')).toBe(true);
    const a = assemblyAnchor(parts, 'pw3', 'buffer:-1:1')!,
      b = assemblyAnchor(parts, 'pw3', 'buffer:1:1')!;
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(PW3.length, 8);
    for (const end of [-1, 1]) {
      const p = assemblyAnchor(parts, 'pw3', `shunter:${end}`)!;
      expect(Math.sign(-p.x * Math.sin(angle) + p.y * Math.cos(angle))).toBe(
        end,
      );
    }
  }
});
it('tapers only the end segments and keeps vertical edges parallel', () => {
  expect(pw3BodyPoint(point(0, 1.4, 2))).toEqual(point(0, 1.4, 2));
  expect(pw3BodyPoint(point(5.85, 1.4, 1.3)).y).toBeCloseTo(1.12);
  expect(pw3BodyPoint(point(5.85, 1.4, 3.3)).y).toBeCloseTo(1.12);
});
it.each([false, true])(
  'places the raised end toward the engine on the review track (curve %s)',
  (curve) => {
    const s = compartmentCoachGameSetup(curve),
      poses = vehiclePoses(s);
    const v = s.vehicles['gepaeckwagen-1'];
    expect(
      s.consists.find((c) => c.id === 'personenzug')!.vehicleIds.slice(0, 2),
    ).toEqual(['t11-01', v.id]);
    const p = poses.find((p) => p.id === v.id)!,
      loco = poses.find((p) => p.id === 't11-01')!;
    expect(
      -Math.cos(p.angle) * (loco.x - p.x) + -Math.sin(p.angle) * (loco.y - p.y),
    ).toBeGreaterThan(0);
  },
);
