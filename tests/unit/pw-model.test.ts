import { describe, expect, it } from 'vitest';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { placedPwParts } from '../../src/rendering/pw-model';
import { PW } from '../../src/rendering/pw-spec';
import {
  wagonDepthY,
  WAGON_ART_DEPTH,
} from '../../src/rendering/wagon-depth-layout';

describe('Pw: gemeinsame metrische Bauteile', () => {
  it.each([0, Math.PI / 2, Math.PI, -Math.PI / 2])(
    'dreht unveränderte Rad- und Pufferanker um %s',
    (angle) => {
      const parts = placedPwParts(angle);
      for (const end of [-1, 1])
        for (const side of [-1, 1]) {
          for (const [name, local] of [
            [
              `buffer:${end}:${side}`,
              point((end * PW.length) / 2, side * 0.875, 1.04),
            ],
            [
              `wheel:${end}:${side}`,
              point((end * PW.axleBase) / 2, side * 0.7175, 0),
            ],
          ] as const) {
            const actual = assemblyAnchor(parts, 'pw', name)!;
            const expected = transform(local, point(), angle);
            expect(actual.x).toBeCloseTo(expected.x);
            expect(actual.y).toBeCloseTo(expected.y);
            expect(actual.z).toBeCloseTo(expected.z);
          }
        }
    },
  );
  it('hält den Rahmen unter dem Boden und führt die äußeren Anker mit der Wagentiefe mit', () => {
    const parts = placedPwParts();
    const frame = parts.find((p) => p.id === 'pw:frame')!;
    for (const shape of frame.shapes) {
      expect(shape.kind).toBe('box');
      if (shape.kind === 'box')
        expect(shape.from.z + shape.size.z).toBeLessThanOrEqual(1.23);
    }
    expect(assemblyAnchor(parts, 'pw', 'door:1')!.y).toBeCloseTo(
      wagonDepthY(1.4, WAGON_ART_DEPTH),
    );
    expect(Math.abs(assemblyAnchor(parts, 'pw', 'tail:-1:-1')!.y)).toBeLessThan(
      Math.abs(assemblyAnchor(parts, 'pw', 'tail:1:-1')!.y),
    );
  });
  it('verschiebt beim Öffnen ausschließlich die Schiebetüren samt Ankern nicht den Wagenkasten', () => {
    const closed = placedPwParts(),
      open = placedPwParts(0, 1);
    for (const part of closed) {
      const next = open.find((p) => p.id === part.id)!;
      expect(next.position.x - part.position.x).toBeCloseTo(
        part.id.includes('sliding-door:') ? PW.doorTravel : 0,
      );
      expect(next.position.y).toBe(part.position.y);
      expect(metricShapes(next.shapes)).toEqual(metricShapes(part.shapes));
    }
  });
});
describe('Pw: Türvorführung und Vollräder', () => {
  it('öffnet und schließt die Tür ohne Radlaufzustand', async () => {
    const { pwDemoMotion } = await import('../../src/rendering/pw-demo-motion');
    expect(pwDemoMotion(0)).toEqual({ door: 0, loaded: true });
    expect(pwDemoMotion(3)).toEqual({ door: 1, loaded: true });
    expect(pwDemoMotion(6)).toEqual({ door: 0, loaded: true });
    expect(pwDemoMotion(9)).toEqual(pwDemoMotion(6));
  });
});

describe('Pw: eingezogenes Dienstabteil und geschlossene Radscheiben', () => {
  it('zieht nur das hohe Wagenende ein und erhält Länge und Höhe', async () => {
    const { pwBodyPoint } = await import('../../src/rendering/pw-body-taper');
    const front = pwBodyPoint(point(-PW.end, PW.halfWidth, 3.8));
    expect(front.x).toBe(-PW.end);
    expect(front.y).toBeCloseTo(PW.halfWidth - PW.endInset);
    expect(front.z).toBe(3.8);
    for (const x of [-PW.taperStart, 0, PW.end])
      expect(pwBodyPoint(point(x, PW.halfWidth, 3.8))).toEqual(
        point(x, PW.halfWidth, 3.8),
      );
  });
  it('schließt alle vier Radscheiben ohne Speichen und ohne Veränderung des Achsstands', () => {
    const parts = placedPwParts(),
      wheels = parts.filter((p) => p.id.startsWith('pw:wheel:'));
    expect(wheels).toHaveLength(4);
    expect(parts.some((p) => p.id.includes('wheel-spokes:'))).toBe(false);
    for (const wheel of wheels) {
      expect(Math.abs(wheel.position.x)).toBeCloseTo(PW.axleBase / 2);
      expect(
        wheel.shapes.some(
          (s) =>
            s.kind === 'tube' &&
            s.radius >= 0.405 &&
            s.from.x === s.to.x &&
            s.from.z === 0.5 &&
            s.to.z === 0.5,
        ),
      ).toBe(true);
    }
  });
});

describe('Pw: Stirnwände und Abteilwagen-Stirntritte', () => {
  it('ersetzt die hohe Stirntür durch das runde Beobachtungsfenster des Pw3', async () => {
    const { pwFittings } = await import('../../src/rendering/pw-fittings');
    const { pw3Porthole } = await import('../../src/rendering/pw3-porthole');
    const parts = pwFittings(),
      window = parts.find((p) => p.id === 'pw:end-porthole')!;
    expect(parts.some((p) => p.id === 'pw:front-door')).toBe(false);
    expect(
      window.shapes.map((shape) => ({ ...shape, alpha: undefined })),
    ).toEqual(
      pw3Porthole().shapes.map((shape) => ({ ...shape, alpha: undefined })),
    );
    expect(window.shapes.some((shape) => shape.alpha === 0.18)).toBe(true);
    expect(window.origin.z).toBe(3.64);
    for (const end of [-1, 1]) {
      const braces = parts.find(
        (p) => p.id === 'pw:end-bracing:' + end,
      )!.shapes;
      expect(braces).toHaveLength(2);
      expect(
        braces.every(
          (s) => s.kind === 'box' && s.size.z > s.size.x && s.size.z > s.size.y,
        ),
      ).toBe(true);
    }
  });
  it('hat den braunen Stirnauftritt ausschließlich am Gepäckende', async () => {
    const { pwEndAccess } = await import('../../src/rendering/pw-end-access');
    expect(pwEndAccess().some((p) => p.id === 'pw:front-access')).toBe(false);
    for (const part of pwEndAccess().filter((p) => p.id.endsWith('-access'))) {
      const plates = part.shapes.filter((shape) => shape.kind === 'box');
      expect(plates).toHaveLength(3);
      for (const plate of plates) {
        expect(plate.color).toBe(PW.paint);
        if (plate.kind === 'box')
          expect(plate.from.z + plate.size.z).toBeGreaterThanOrEqual(1.7);
      }
    }
  });
});

describe('Pw: Einstiegstritt und gemeinsame Modellteile', () => {
  it('hält den seitlichen Einstiegstritt genau unter der Tür und in deren Breite', async () => {
    const { pwDoors } = await import('../../src/rendering/pw-doors');
    const { PW_ENTRY } = await import('../../src/rendering/pw-body');
    for (const side of [-1, 1]) {
      const rail = pwDoors().find((p) => p.id === 'pw:door-rails:' + side)!;
      const step = rail.shapes.find(
        (s) => s.kind === 'box' && s.from.z === 0.66,
      )!;
      expect(step.kind).toBe('box');
      if (step.kind === 'box') {
        expect(step.from.x).toBeCloseTo(PW_ENTRY.x);
        expect(step.size.x).toBe(PW_ENTRY.width);
      }
    }
  });
  it.each([0, Math.PI / 2, Math.PI])(
    'führt Rangiereranker mit den Aufstiegstritten bei %s mit',
    (angle) => {
      const parts = placedPwParts(angle);
      for (const end of [-1, 1]) {
        const part = end < 0 ? 'pw:door-rails:-1' : 'pw:rear-shunter-step:1';
        const root = assemblyAnchor(parts, 'pw', 'shunter:' + end)!;
        const step = assemblyAnchor(
          parts,
          part,
          end < 0 ? 'shunter' : 'stand',
        )!;
        expect(root.x).toBeCloseTo(step.x);
        expect(root.y).toBeCloseTo(step.y);
        expect(root.z).toBeCloseTo(step.z);
      }
    },
  );
  it('teilt feste Formen zwischen Ansichten ohne ihre Platzierungen zu koppeln', () => {
    const first = placedPwParts(),
      second = placedPwParts();
    expect(first[0]).not.toBe(second[0]);
    expect(first[0].shapes).toBe(second[0].shapes);
    first[0].position.x += 1;
    expect(second[0].position.x).toBe(0);
    expect(assemblyAnchor(second, 'pw', 'couplingTrigger:1')!.x).toBe(
      PW.length / 2,
    );
  });
});

function metricShapes(shapes: unknown) {
  return JSON.parse(
    JSON.stringify(shapes, (_, value) =>
      typeof value === 'number' ? Number(value.toFixed(9)) : value,
    ),
  );
}
