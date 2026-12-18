import { assetParams } from '../../src/review/asset-editor/editor-family';
import { describe, expect, it } from 'vitest';
import { point } from '../../src/rendering/modular/assembly';
import { pwpostEditorAsset } from '../../src/review/asset-editor/editor-assets';
import { targetOf } from '../../src/review/asset-editor/editor-edit';
import { addPart } from '../../src/review/asset-editor/editor-add';
import { diffChanges } from '../../src/review/asset-editor/editor-diff';
import {
  applyDrag,
  dragAnchor,
  dragChanges,
  snapDelta,
  snapVector,
} from '../../src/review/asset-editor/editor-drag';
import {
  editorReducer,
  openState,
} from '../../src/review/asset-editor/editor-state';
import { dragAxes } from '../../src/review/asset-editor/viewport/viewport-handles';

const asset = pwpostEditorAsset();
const original = assetParams(asset, 'standard');
const plate = targetOf(asset, 'pwpost:cab-underplate')!;
const centre = point();
const drag = (
  handle: Parameters<typeof applyDrag>[2]['handle'],
  delta = point(),
) => applyDrag(original, plate, { handle, delta, centre });

describe('asset editor drag', () => {
  it('snaps deltas to the grid and to 1 mm with Alt', () => {
    expect(snapDelta(0.0213, 5, false)).toBe(0.02);
    expect(snapDelta(0.0213, 5, true)).toBe(0.021);
    expect(snapDelta(-0.026, 10, false)).toBe(-0.03);
    expect(snapVector(point(0.0213, 0, -0.051), 50, false)).toEqual(
      point(0, 0, -0.05),
    );
  });
  it('drags the maximum edge and keeps the minimum edge', () => {
    const box = drag({ kind: 'face', axis: 'x', side: 1 }, point(0.02)).params
      .parts['cab-underplate'];
    expect(box).toMatchObject({ x: -5.35, length: 0.91 });
    expect(
      diffChanges(
        original,
        drag({ kind: 'face', axis: 'x', side: 1 }, point(0.02)).params,
      ),
    ).toHaveLength(1);
  });
  it('drags the minimum edge and keeps the maximum edge', () => {
    const box = drag({ kind: 'face', axis: 'x', side: -1 }, point(-0.02)).params
      .parts['cab-underplate'];
    expect(box.x).toBe(-5.37);
    expect(box.length).toBe(0.91);
    expect(box.x + box.length).toBeCloseTo(-4.46, 9);
  });
  it('moves the body on the dragged axes only and never shrinks below 1 mm', () => {
    const moved = drag({ kind: 'body' }, point(0.01, 0, -0.005)).params.parts[
      'cab-underplate'
    ];
    expect(moved).toMatchObject({ x: -5.34, y: -1.31, z: 1.245, length: 0.89 });
    const flat = dragChanges(
      original.parts['cab-underplate'],
      { kind: 'face', axis: 'z', side: 1 },
      point(0, 0, -1),
    );
    expect(flat).toEqual([{ field: 'height', value: 0.001, edge: 'min' }]);
  });
  it('asks before resizing a linked part but moves it freely', () => {
    const { params, id } = addPart(original, {
      kind: 'link',
      ref: 'compartment-coach:gas-tank',
    });
    const target = { kind: 'added' as const, id };
    const resize = applyDrag(params, target, {
      handle: { kind: 'face', axis: 'x', side: 1 },
      delta: point(0.1),
      centre,
    });
    expect(resize.needsCopy).toBe(true);
    expect(resize.pending).toMatchObject({ field: 'length', edge: 'min' });
    const moved = applyDrag(params, target, {
      handle: { kind: 'body' },
      delta: point(0.1),
      centre,
    });
    expect(moved.params.added[0]).toMatchObject({
      origin: { x: 0.1 },
      source: { kind: 'link' },
    });
  });
  it('moves anchors from their start position', () => {
    const start = asset.anchors(original)['shunter:-1'];
    const moved = dragAnchor(original, 'shunter:-1', start, point(0, 0, 0.05));
    expect(moved.anchors['shunter:-1'].z).toBeCloseTo(start.z + 0.05, 9);
  });
  it('records a whole drag as one undo step and can cancel it', () => {
    let state = openState(asset, 'standard');
    state = editorReducer(state, { type: 'drag', phase: 'start' });
    for (const d of [0.005, 0.01, 0.02])
      state = editorReducer(state, {
        type: 'dragMove',
        params: drag({ kind: 'face', axis: 'x', side: 1 }, point(d)).params,
      });
    state = editorReducer(state, { type: 'drag', phase: 'end' });
    expect(state.past).toHaveLength(1);
    expect(state.draft!.parts['cab-underplate'].length).toBe(0.91);
    state = editorReducer(state, { type: 'undo' });
    expect(state.draft).toEqual(original);
    state = editorReducer(state, { type: 'drag', phase: 'start' });
    state = editorReducer(state, {
      type: 'dragMove',
      params: drag({ kind: 'body' }, point(1)).params,
    });
    state = editorReducer(state, { type: 'drag', phase: 'cancel' });
    expect(state.draft).toEqual(original);
  });
  it('offers handles in the fixed views only', () => {
    expect(dragAxes('left')).toEqual(['x', 'z']);
    expect(dragAxes('bottom')).toEqual(['x', 'y']);
    expect(dragAxes('free')).toEqual([]);
  });
});
