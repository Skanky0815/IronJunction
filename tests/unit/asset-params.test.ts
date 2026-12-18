import { describe, expect, it } from 'vitest';
import raw from '../../src/rendering/pwpost.params.json' with { type: 'json' };
import { parseAssetParams } from '../../src/rendering/asset-params-parse';
import { withAnchorOverrides } from '../../src/rendering/asset-params';
import { addedParts } from '../../src/rendering/added-parts';
import { coachGasTankShapes } from '../../src/rendering/compartment-coach-gas-tanks';
import { pwpostParts, pwpostAnchors } from '../../src/rendering/pwpost-model';
import { pwpostVariant } from '../../src/rendering/pwpost-params';
import { PWPOST as P } from '../../src/rendering/pwpost-spec';
import { point } from '../../src/rendering/modular/assembly';
import type { Box } from '../../src/rendering/modular/assembly';

const clone = () => JSON.parse(JSON.stringify(raw));
describe('asset parameters', () => {
  it('reads the PwPost brake cab underplate as the former formula', () => {
    const plate = pwpostParts().find((p) => p.id === 'pwpost:cab-underplate')!;
    const shape = plate.shapes[0] as Box;
    expect(plate.shapes).toHaveLength(1);
    expect(shape.from.x).toBeCloseTo(P.cabStart - 0.075, 9);
    expect(shape.size.x).toBeCloseTo(P.cabEnd - P.cabStart + 0.075, 9);
    expect(shape.from).toMatchObject({ y: -1.31, z: 1.25 });
    expect(shape.size).toMatchObject({ y: 2.62, z: 0.04 });
  });
  it.each([
    [
      'negative size',
      (d: ReturnType<typeof clone>) =>
        (d.variants.standard.parts['cab-underplate'].length = -1),
    ],
    [
      'text value',
      (d: ReturnType<typeof clone>) =>
        (d.variants.standard.parts['cab-underplate'].x = '1'),
    ],
    [
      'far position',
      (d: ReturnType<typeof clone>) =>
        (d.variants.standard.parts['cab-underplate'].z = 999),
    ],
    [
      'missing anchors',
      (d: ReturnType<typeof clone>) => delete d.variants.standard.anchors,
    ],
    [
      'bad added id',
      (d: ReturnType<typeof clone>) =>
        d.variants.standard.added.push({
          id: '../x',
          label: 'x',
          origin: point(),
          source: { kind: 'link', ref: 'a' },
        }),
    ],
    ['no variants', (d: ReturnType<typeof clone>) => (d.variants = {})],
  ])('rejects %s', (_, change) => {
    const data = clone();
    change(data);
    expect(() => parseAssetParams(data)).toThrow(/Ungültige Assetparameter/);
  });
  it('keeps anchors unless a known anchor is overridden', () => {
    const base = pwpostAnchors();
    expect(pwpostAnchors({ ...pwpostVariant(), anchors: {} })).toEqual(base);
    const moved = withAnchorOverrides(base, {
      'shunter:-1': point(1, 2, 3),
      unknown: point(),
    });
    expect(moved['shunter:-1']).toEqual(point(1, 2, 3));
    expect(moved).not.toHaveProperty('unknown');
  });
  it('builds added primitives, links and copies', () => {
    const parts = addedParts('pwpost', [
      {
        id: 'kasten',
        label: 'Quader',
        origin: point(1),
        source: { kind: 'box', size: point(1, 2, 3), color: 1 },
      },
      {
        id: 'rohr',
        label: 'Zylinder',
        origin: point(),
        source: { kind: 'cylinder', size: point(2, 0.4, 0.4), color: 1 },
      },
      {
        id: 'tank',
        label: 'Gas',
        origin: point(),
        source: { kind: 'link', ref: 'compartment-coach:gas-tank' },
      },
      {
        id: 'kopie',
        label: 'Gas',
        origin: point(),
        source: { kind: 'copy', ref: 'compartment-coach:gas-tank', shapes: [] },
      },
    ]);
    expect(parts.map((p) => p.id)).toEqual([
      'pwpost:added:kasten',
      'pwpost:added:rohr',
      'pwpost:added:tank',
      'pwpost:added:kopie',
    ]);
    expect(parts[1].shapes[0]).toMatchObject({ kind: 'tube', radius: 0.2 });
    expect(parts[2].shapes).toEqual(coachGasTankShapes());
    expect(parts[3].shapes).toEqual([]);
  });
});
