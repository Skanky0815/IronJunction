import { assetParams } from '../../src/review/asset-editor/editor-family';
import { describe, expect, it } from 'vitest';
import { point } from '../../src/rendering/modular/assembly';
import type { VariantParams } from '../../src/rendering/asset-params';
import { pwpostEditorAsset } from '../../src/review/asset-editor/editor-assets';
import {
  editField,
  resizeSpan,
  targetOf,
  targetValues,
} from '../../src/review/asset-editor/editor-edit';
import {
  changeCount,
  diffChanges,
  resetTarget,
  withAnchor,
  resetAnchor,
} from '../../src/review/asset-editor/editor-diff';
import { addPart } from '../../src/review/asset-editor/editor-add';
import { applySave } from '../../src/review/asset-editor/editor-save';
import { editTargets } from '../../src/review/asset-editor/editor-targets';
import {
  editorReducer,
  openState,
} from '../../src/review/asset-editor/editor-state';
import text from '../../src/rendering/pwpost.params.json?raw';

const asset = pwpostEditorAsset();
const original = assetParams(asset, 'standard');
const plate = targetOf(asset, 'pwpost:cab-underplate')!;
const centre = point();
const lengthen = (
  params: VariantParams,
  edge: 'outer' | 'inner' | 'center',
  mm = 20,
) =>
  editField(params, plate, {
    field: 'length',
    value: original.parts['cab-underplate'].length + mm / 1000,
    edge,
    centre,
  }).params;
const placed = (params: VariantParams) => asset.parts('standard', params, {});
const others = (params: VariantParams) =>
  JSON.stringify(
    placed(params).filter((p) => p.id !== 'pwpost:cab-underplate'),
  );

describe('asset editor edits', () => {
  it('only offers released parts and added parts for editing', () => {
    expect(targetOf(asset, 'pwpost:cab-underplate')).toEqual({
      kind: 'param',
      key: 'cab-underplate',
    });
    expect(targetOf(asset, 'pwpost:cab')).toBeNull();
    expect(targetOf(asset, 'pwpost:added:quader-1')).toEqual({
      kind: 'added',
      id: 'quader-1',
    });
  });
  it('keeps the outer edge when the sheet grows 20 mm inwards', () => {
    const draft = lengthen(original, 'outer');
    expect(draft.parts['cab-underplate']).toMatchObject({
      x: -5.35,
      length: 0.91,
    });
    expect(diffChanges(original, draft)).toEqual([
      {
        kind: 'part',
        id: 'cab-underplate',
        field: 'length',
        from: 0.89,
        to: 0.91,
      },
    ]);
    const saved = applySave(
      text,
      {
        asset: 'pwpost',
        variant: 'standard',
        changes: diffChanges(original, draft),
      },
      editTargets(),
    );
    expect(
      JSON.parse(saved.text!).variants.standard.parts['cab-underplate'].length,
    ).toBe(0.91);
  });
  it('moves only the outer edge when the inner edge is fixed', () => {
    const box = lengthen(original, 'inner').parts['cab-underplate'];
    expect(box.x).toBe(-5.37);
    expect(box.x + box.length).toBeCloseTo(-4.46, 9);
    expect(changeCount(original, lengthen(original, 'inner'))).toBe(2);
  });
  it('grows around the centre', () => {
    expect(resizeSpan(0, 1, 1.2, 'center', 5)).toBeCloseTo(-0.1);
    expect(resizeSpan(1, 1, 1.2, 'outer', 0)).toBeCloseTo(0.8);
    expect(resizeSpan(1, 1, 1.2, 'inner', 0)).toBe(1);
  });
  it('leaves every other part and every anchor unchanged', () => {
    const draft = lengthen(original, 'outer');
    expect(others(draft)).toBe(others(original));
    expect(asset.anchors(draft)).toEqual(asset.anchors(original));
  });
  it('resets a single part to exactly the original', () => {
    const draft = lengthen(original, 'inner');
    const reset = resetTarget(original, draft, plate);
    expect(reset).toEqual(original);
    expect(JSON.stringify(placed(reset))).toBe(
      JSON.stringify(placed(original)),
    );
  });
  it('stores anchor moves as overrides and resets them', () => {
    const p = point(-5.7, 0.4, 0.45);
    const draft = withAnchor(original, 'shunter:-1', p);
    expect(asset.anchors(draft)['shunter:-1']).toEqual(p);
    expect(diffChanges(original, draft)).toEqual([
      { kind: 'anchor', id: 'shunter:-1', from: null, to: p },
    ]);
    expect(resetAnchor(original, draft, 'shunter:-1')).toEqual(original);
  });
  it('asks before resizing a linked part and then turns it into a copy', () => {
    const { params, id } = addPart(original, {
      kind: 'link',
      ref: 'compartment-coach:gas-tank',
    });
    const target = { kind: 'added' as const, id };
    const before = targetValues(params, target)!;
    const change = {
      field: 'length' as const,
      value: before.length + 0.2,
      edge: 'outer' as const,
      centre,
    };
    expect(editField(params, target, change)).toEqual({
      params,
      needsCopy: true,
    });
    const moved = editField(params, target, {
      ...change,
      field: 'x',
      value: 1,
    }).params;
    expect(moved.added[0].source.kind).toBe('link');
    const copied = editField(params, target, change, true).params;
    expect(copied.added[0].source.kind).toBe('copy');
    expect(targetValues(copied, target)!.length).toBeCloseTo(
      before.length + 0.2,
      3,
    );
  });
  it('undoes and redoes edits and isolates variants', () => {
    let state = openState(asset, 'standard');
    state = editorReducer(state, {
      type: 'edit',
      params: lengthen(original, 'outer'),
    });
    expect(changeCount(state.original!, state.draft!)).toBe(1);
    state = editorReducer(state, { type: 'undo' });
    expect(state.draft).toEqual(original);
    state = editorReducer(state, { type: 'redo' });
    expect(state.draft!.parts['cab-underplate'].length).toBe(0.91);
    expect(assetParams(asset, 'standard')).toEqual(original);
  });
});
