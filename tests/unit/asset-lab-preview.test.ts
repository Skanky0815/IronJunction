import { describe, expect, it } from 'vitest';
import {
  objectPreview,
  previewSpec,
  syncLabPreview,
} from '../../src/review/asset-lab-preview-model';
import { defaults, type LabState } from '../../src/review/asset-lab-state';

function state(): LabState {
  return {
    assets: defaults(),
    selected: 'K01',
    previewId: null,
    previewValue: 'halt',
    previews: {},
    elapsed: null,
    playing: false,
    swingDirection: 'auto',
    zoom: 24,
    panX: 0,
    panY: 0,
    snap: true,
    anchors: true,
    grid: true,
  };
}

describe('isolated object previews', () => {
  it('pauses on selection changes and keeps crane poses independent', () => {
    const s = state();
    s.assets.push({ ...s.assets[0], id: 'K02' });
    syncLabPreview(s);
    s.elapsed = 20;
    s.swingDirection = 'left';
    s.playing = true;
    s.selected = 'K02';
    syncLabPreview(s);
    expect(s.playing).toBe(false);
    expect(s.elapsed).toBeNull();
    expect(objectPreview(s, s.assets[0])).toEqual({
      elapsed: 20,
      value: 'halt',
      swingDirection: 'left',
    });
    s.elapsed = 5;
    s.selected = 'K01';
    syncLabPreview(s);
    expect(s.elapsed).toBe(20);
    expect(s.swingDirection).toBe('left');
    expect(objectPreview(s, s.assets[3]).elapsed).toBe(5);
  });

  it('cleans removed previews and safely deselects the last object', () => {
    const s = state();
    syncLabPreview(s);
    s.elapsed = 20;
    s.selected = 'T01';
    syncLabPreview(s);
    s.assets = [];
    s.selected = null;
    syncLabPreview(s);
    expect(s.previews).toEqual({});
    expect(s.previewId).toBeNull();
    expect(s.playing).toBe(false);
    expect(s.elapsed).toBeNull();
  });

  it('offers no invented animation for static objects', () => {
    expect(previewSpec('interlocking').duration).toBeNull();
    expect(previewSpec('interlocking').kind).toBe('none');
    for (const kind of ['t11', 'g8'])
      expect(previewSpec(kind).states.map((s) => s.value)).toContain('rolling');
    expect(previewSpec('crane').duration).toBe(45);
    expect(previewSpec('t3').states.map((s) => s.value)).toContain('rolling');
  });
});
