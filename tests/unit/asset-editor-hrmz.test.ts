import { describe, expect, it } from 'vitest';
import { point } from '../../src/rendering/modular/assembly';
import { editorAsset } from '../../src/review/asset-editor/editor-catalogue';
import {
  assetFamily,
  assetParams,
} from '../../src/review/asset-editor/editor-family';
import {
  buildParts,
  overridable,
} from '../../src/review/asset-editor/editor-build';
import {
  editField,
  targetOf,
  targetValues,
} from '../../src/review/asset-editor/editor-edit';
import { resetTarget } from '../../src/review/asset-editor/editor-diff';
import { partBounds } from '../../src/review/asset-editor/editor-geometry';
import { editTargets } from '../../src/review/asset-editor/editor-targets';

const asset = editorAsset('wagen:hhcab');
const variant = asset.variants[0].id;
const params = assetParams(asset, variant);
const { placements, ids } = overridable(asset, variant, params);
const front = 'pair:0:hrmz:bolster',
  rear = 'pair:1:hrmz:bolster';
const centre = point();

function moveFront(field: 'x' | 'length', delta: number) {
  const target = targetOf(asset, front, ids)!;
  const start = targetValues(params, target, placements)!;
  const change = { field, value: start[field] + delta, edge: 'min' as const };
  return editField(params, target, { ...change, centre }, false, placements)
    .params;
}

describe('asset editor HH timber wagon pair', () => {
  it('edits both wagons of the pair through their shared part ids', () => {
    expect(assetFamily(asset)).toBe('hrmz');
    expect(ids.get(front)).toBe('hrmz:bolster');
    expect(ids.get(rear)).toBe('hrmz:bolster');
    expect(targetOf(asset, front, ids)).toEqual({
      kind: 'override',
      id: front,
      key: 'hrmz:bolster',
    });
    expect(editTargets().asset(asset.id)!.overrides).toContain('hrmz:bolster');
  });
  it('moves the turned bolster in world axes and mirrors it on the other wagon', () => {
    const moved = moveFront('x', 0.05);
    expect(moved.overrides!['hrmz:bolster'].shift!.x).toBeCloseTo(-0.05, 9);
    const before = partBounds(buildParts(asset, variant, params, {}));
    const after = partBounds(buildParts(asset, variant, moved, {}));
    const dx = (id: string) => after.get(id)!.min.x - before.get(id)!.min.x;
    expect(dx(front)).toBeCloseTo(0.05, 6);
    expect(dx(rear)).toBeCloseTo(-0.05, 6);
    const target = targetOf(asset, front, ids)!;
    expect(resetTarget(params, moved, target).overrides).toEqual({});
  });
  it('resizes the bolster without moving its children or the other parts', () => {
    const grown = moveFront('length', 0.1);
    const before = partBounds(buildParts(asset, variant, params, {}));
    const after = partBounds(buildParts(asset, variant, grown, {}));
    const size = (b: typeof before, id: string) =>
      b.get(id)!.max.x - b.get(id)!.min.x;
    expect(size(after, front) - size(before, front)).toBeCloseTo(0.1, 6);
    for (const [id, b] of before)
      if (!id.endsWith('hrmz:bolster')) expect(after.get(id), id).toEqual(b);
  });
});
