import { assetParams } from '../../src/review/asset-editor/editor-family';
import { describe, expect, it } from 'vitest';
import { point } from '../../src/rendering/modular/assembly';
import { pwpostEditorAsset } from '../../src/review/asset-editor/editor-assets';
import {
  gapBetween,
  nearestPart,
  overlaps,
  partBounds,
  vertexCount,
} from '../../src/review/asset-editor/editor-geometry';
import {
  movedParts,
  newCollisions,
} from '../../src/review/asset-editor/editor-collisions';
import { addPart } from '../../src/review/asset-editor/editor-add';
import { editField, targetOf } from '../../src/review/asset-editor/editor-edit';

const asset = pwpostEditorAsset();
const original = assetParams(asset, 'standard');
const rest = asset.parts('standard', original, {});

describe('asset editor geometry', () => {
  it('measures gaps between bounds', () => {
    const a = { min: point(0, 0, 0), max: point(1, 1, 1) };
    const b = { min: point(1.02, 0, 0), max: point(2, 1, 1) };
    expect(gapBetween(a, b).x).toBeCloseTo(0.02);
    expect(overlaps(a, b)).toBe(false);
    expect(
      overlaps(a, { min: point(0.5, 0.5, 0.5), max: point(2, 2, 2) }),
    ).toBe(true);
  });
  it('bounds the underplate and finds a neighbour', () => {
    const bounds = partBounds(rest);
    const plate = bounds.get('pwpost:cab-underplate')!;
    expect(plate.min.x).toBeCloseTo(-5.35);
    expect(plate.max.z).toBeCloseTo(1.29);
    expect(nearestPart(bounds, 'pwpost:cab-underplate')).not.toBeNull();
  });
  it('reports only new overlaps of moved or added parts', () => {
    const { params, id } = addPart(original, { kind: 'box' });
    const target = targetOf(asset, `pwpost:added:${id}`)!;
    const sunk = editField(params, target, {
      field: 'z',
      value: 0.9,
      edge: 'outer',
      centre: point(),
    }).params;
    const current = asset.parts('standard', sunk, {});
    const moved = movedParts(current, rest);
    expect(moved).toEqual(new Set([`pwpost:added:${id}`]));
    const found = newCollisions(partBounds(current), partBounds(rest), moved);
    expect(found.length).toBeGreaterThan(0);
    expect(
      newCollisions(partBounds(rest), partBounds(rest), movedParts(rest, rest)),
    ).toEqual([]);
  });
  it('counts vertices of the PwPost within the wagon budget and adds parts', () => {
    const base = vertexCount(rest);
    expect(base).toBeLessThan(asset.budget!.limit);
    const { params } = addPart(original, { kind: 'box' });
    expect(vertexCount(asset.parts('standard', params, {}))).toBeGreaterThan(
      base,
    );
  });
});
