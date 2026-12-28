import { expect, it } from 'vitest';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { Container, Graphics } from '../../src/rendering/scene';
import { drawLabAsset, type LabView } from '../../src/review/asset-lab-drawing';
import {
  previewSpec,
  type PreviewValue,
} from '../../src/review/asset-lab-preview-model';
import { nextAsset, type LabState } from '../../src/review/asset-lab-state';
import { labRepresentatives } from '../helpers/lab-representatives';

function labView(): LabView {
  return {
    app: null as never,
    world: new Container(),
    bed: new Graphics(),
    bedding: new Container(),
    channels: new Container(),
    below: new Container(),
    cars: new Container(),
    above: new Container(),
    marks: new Container(),
    hits: new Map(),
    coalMaterials: {},
    platformMaterials: {},
  };
}

function labState(): LabState {
  return {
    assets: [],
    selected: null,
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

function draw(kind: string, value: PreviewValue, elapsed: number) {
  const state = labState();
  const asset = nextAsset(state, kind);
  state.assets.push(asset);
  state.previews[asset.id] = { value, elapsed, swingDirection: 'auto' };
  const view = labView();
  gpuScope(() => drawLabAsset(view, asset, state));
  return view.hits.get(asset.id);
}

it.each(labRepresentatives())('draws %s in every preview state', (kind) => {
  const { states, duration } = previewSpec(kind);
  const values = states.length ? states.map((s) => s.value) : ['halt' as const];
  for (const value of values)
    expect(
      draw(kind, value, (duration ?? 0) / 2)?.children.length,
      value,
    ).toBeGreaterThan(0);
});
