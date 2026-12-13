import { Container, Geometry, Shader } from 'pixi.js';
import type { UniformGroup } from 'pixi.js';
import { glyphAtlas } from '../lettering/glyph-atlas';
import type { LetterQuad } from '../lettering/letter-quads';
import { LETTER_FRAGMENT, LETTER_VERTEX } from '../lettering/letter-shader';
import { numberTable } from '../lettering/number-table';
import {
  clearMeshes,
  layerMesh,
  modelPlacement,
  placementUpdater,
  view,
} from './gpu-model';
import { packedValue } from './gpu-pack';
import { releaseAfterUpload } from './gpu-release';

export const LETTER_LIGHT = [0.78, 0.22];
export const LETTER_DEPTH_BIAS = 0.008;
const CORNERS = [
  [0, 1],
  [2, 1],
  [2, 3],
  [0, 3],
];
const counters = { builds: 0 };
export const letterBuilds = () => counters.builds;

function allocate(count: number) {
  return {
    position: new Float32Array(count * 12),
    normal: new Int8Array(count * 16),
    color: new Uint8Array(count * 16),
    uv: new Float32Array(count * 8),
    material: new Float32Array(count * 16),
    glyph: new Float32Array(count * 16),
    index: new Uint32Array(count * 6),
  };
}
export type LetterArrays = ReturnType<typeof allocate>;

function writeVertex(out: LetterArrays, at: number, q: LetterQuad, k: number) {
  const p = q.points[k],
    n = q.normal,
    em = q.em;
  out.position.set([p.x, p.y, p.z], at * 3);
  out.normal.set(
    [n.x, n.y, n.z].map((c) => packedValue(c, 127)),
    at * 4,
  );
  out.color.set(
    [16, 8, 0].map((shift) => (q.color >> shift) & 255),
    at * 4,
  );
  out.uv.set([q.uv[CORNERS[k][0]], q.uv[CORNERS[k][1]]], at * 2);
  out.material.set([0, ...LETTER_LIGHT, q.bias ?? LETTER_DEPTH_BIAS], at * 4);
  out.glyph.set([q.slot ?? -1, em?.x ?? 0, em?.y ?? 0, em?.z ?? 0], at * 4);
}

export function letterArrays(quads: LetterQuad[]) {
  const out = allocate(quads.length);
  quads.forEach((q, i) => {
    for (let k = 0; k < 4; k++) writeVertex(out, i * 4 + k, q, k);
    out.index.set(
      [0, 1, 2, 0, 2, 3].map((corner) => i * 4 + corner),
      i * 6,
    );
  });
  return out;
}

export function letterGeometry(quads: LetterQuad[]) {
  const b = letterArrays(quads);
  return releaseAfterUpload(
    new Geometry({
      attributes: {
        aPosition: { buffer: b.position, format: 'float32x3' },
        aNormal: { buffer: b.normal, format: 'snorm8x4' },
        aColor: { buffer: b.color, format: 'unorm8x4' },
        aUv: { buffer: b.uv, format: 'float32x2' },
        aMaterial: { buffer: b.material, format: 'float32x4' },
        aGlyph: { buffer: b.glyph, format: 'float32x4' },
      },
      indexBuffer: b.index,
    }),
  );
}

const letterShader = (place: UniformGroup) =>
  Shader.from({
    gl: { vertex: LETTER_VERTEX, fragment: LETTER_FRAGMENT },
    resources: { view, place, uAtlas: glyphAtlas(), uNumbers: numberTable() },
  });

export function createLetterModel(lift = 0) {
  const root = new Container(),
    place = modelPlacement(lift);
  let shader: Shader | null = null;
  root.once('destroyed', () => shader?.destroy(false));
  return {
    root,
    place: placementUpdater(place),
    setQuads(quads: LetterQuad[]) {
      clearMeshes(root);
      if (!quads.length) return;
      shader ??= letterShader(place);
      root.addChild(layerMesh(letterGeometry(quads), shader, false));
      counters.builds++;
    },
    setRow(row: number) {
      place.uniforms.uText = row;
      place.update();
    },
  };
}
export type LetterModel = ReturnType<typeof createLetterModel>;
