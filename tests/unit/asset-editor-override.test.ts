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
import {
  toLocal,
  toWorld,
} from '../../src/review/asset-editor/editor-override';
import {
  diffChanges,
  resetTarget,
} from '../../src/review/asset-editor/editor-diff';
import { partBounds } from '../../src/review/asset-editor/editor-geometry';
import { applySave } from '../../src/review/asset-editor/editor-save';
import { editTargets } from '../../src/review/asset-editor/editor-targets';
import g10File from '../../src/rendering/params/g10.params.json?raw';

const centre = point();
const wagon = editorAsset('wagen:g');
const original = assetParams(wagon, 'standard');
const { placements, ids } = overridable(wagon, 'standard', original);

describe('asset editor part overrides', () => {
  it('finds the family and makes the wagon parts editable', () => {
    expect(assetFamily(wagon)).toBe('g10');
    expect(ids.size).toBeGreaterThan(20);
    expect(targetOf(wagon, [...ids.keys()][0], ids)).toEqual({
      kind: 'override',
      id: [...ids.keys()][0],
    });
  });
  it('converts boxes between part and world frames for right angles', () => {
    const place = {
      position: point(2, 1, 0.5),
      angle: Math.PI / 2,
      span: { x: 0, y: 0, z: 0, length: 1, width: 2, height: 3 },
    };
    const world = toWorld(place.span, place);
    expect(world.length).toBeCloseTo(2, 9);
    expect(world.width).toBeCloseTo(1, 9);
    const back = toLocal(world, place);
    for (const [k, v] of Object.entries(place.span))
      expect(back[k as keyof typeof back]).toBeCloseTo(v, 9);
  });
  it('moves an edge of a wagon part and leaves every other part unchanged', () => {
    const id =
      [...ids.keys()].find((p) => p.includes('frame')) ?? [...ids.keys()][0];
    const target = { kind: 'override' as const, id };
    const before = targetValues(original, target, placements)!;
    const change = {
      field: 'length' as const,
      value: before.length + 0.02,
      edge: 'min' as const,
      centre,
    };
    const draft = editField(original, target, change, false, placements).params;
    const after = partBounds(buildParts(wagon, 'standard', draft, {}));
    const reference = partBounds(buildParts(wagon, 'standard', original, {}));
    expect(after.get(id)!.max.x - reference.get(id)!.max.x).toBeCloseTo(
      0.02,
      6,
    );
    expect(after.get(id)!.min.x).toBeCloseTo(reference.get(id)!.min.x, 6);
    for (const [other, b] of reference)
      if (other !== id) expect(after.get(other)).toEqual(b);
    expect(diffChanges(original, draft)).toMatchObject([
      { kind: 'override', id, from: null },
    ]);
    expect(resetTarget(original, draft, target)).toEqual(original);
  });
  it('saves overrides into the family file and rejects unknown parts', () => {
    const id = [...ids.keys()][0];
    const to = {
      shift: { x: 0.05, y: 0, z: 0 },
      box: { x: 0, y: 0, z: 0, length: 1, width: 1, height: 1 },
    };
    const targets = editTargets();
    const body = {
      asset: 'wagen:g',
      variant: 'standard',
      changes: [{ kind: 'override', id, from: null, to }],
    };
    const saved = applySave(g10File, body, targets);
    expect(saved.result).toMatchObject({
      status: 'saved',
      file: 'src/rendering/params/g10.params.json',
      changed: 1,
    });
    expect(JSON.parse(saved.text!).overrides).toEqual({ [id]: to });
    const unknown = {
      ...body,
      changes: [{ kind: 'override', id: 'g10:nicht-da', from: null, to }],
    };
    expect(applySave(g10File, unknown, targets).result.status).toBe('invalid');
    const stale = {
      ...body,
      changes: [{ kind: 'override', id, from: to, to: null }],
    };
    expect(applySave(g10File, stale, targets).result.status).toBe('conflict');
  });
  it('moves the children of a moved bogie and keeps them when it is resized', () => {
    const coach = editorAsset('wagen:cc');
    const params = assetParams(coach, coach.variants[0].id);
    const variant = coach.variants[0].id;
    const { placements: places } = overridable(coach, variant, params);
    const bogie = 'cc:bogie:rear',
      axle = 'cc:bogie:rear:axle:0';
    const target = { kind: 'override' as const, id: bogie };
    const start = targetValues(params, target, places)!;
    const move = {
      field: 'x' as const,
      value: start.x + 0.05,
      edge: 'min' as const,
      centre,
    };
    const moved = editField(params, target, move, false, places).params;
    const before = partBounds(buildParts(coach, variant, params, {}));
    const after = partBounds(buildParts(coach, variant, moved, {}));
    expect(after.get(axle)!.min.x - before.get(axle)!.min.x).toBeCloseTo(
      0.05,
      6,
    );
    expect(
      targetValues(moved, { kind: 'override', id: axle }, places)!.x,
    ).toBeCloseTo(before.get(axle)!.min.x + 0.05, 3);
    const grow = {
      field: 'length' as const,
      value: start.length + 0.1,
      edge: 'min' as const,
      centre,
    };
    const grown = editField(params, target, grow, false, places).params;
    expect(partBounds(buildParts(coach, variant, grown, {})).get(axle)).toEqual(
      before.get(axle),
    );
  });
});
