import { Matrix, Text } from '../scene';
import type { Container } from '../scene';
import { createLetterModel, letterBuilds } from '../gpu/gpu-letters';
import type { LetterModel } from '../gpu/gpu-letters';
import { currentLift, gpuActive } from '../gpu/gpu-routing';
import { g10SideProject } from '../g10-side-view';
import { HEIGHT_SLANT, project } from '../modular/assembly';
import { glyphAtlas } from './glyph-atlas';
import type { GlyphFont } from './glyph-layout';
import { legendQuads } from './letter-quads';
import type { DecalSpec, LegendText, LetterQuad } from './letter-quads';
import {
  claimNumberRow,
  numberWrites,
  releaseNumberRow,
  writeNumber,
} from './number-table';

export { SIGN_BIAS, wallSpec } from './letter-quads';
export type { DecalSpec, LegendText, LetterQuad } from './letter-quads';

type Mounted = {
  model: LetterModel;
  row: number;
  number: string;
  font: GlyphFont;
};
const mounted = new WeakMap<Container, Mounted>();
export const LETTERING_LABEL = 'lettering';
const FAMILY: Record<GlyphFont, string> = {
  bold: 'Arial, sans-serif',
  plain: 'Arial, sans-serif',
  serif: 'Georgia, serif',
};

export function flatText(legend: LegendText) {
  const font = legend.font ?? 'bold',
    text = new Text({
      text: legend.text,
      resolution: 2,
      style: {
        fontFamily: FAMILY[font],
        fontSize: legend.size ?? 32,
        fontWeight: font === 'bold' ? 'bold' : 'normal',
        fill: legend.fill,
        align: legend.align ?? 'left',
        letterSpacing: legend.letterSpacing ?? 0,
        ...(legend.lineHeight && { lineHeight: legend.lineHeight }),
      },
    });
  text.anchor.set(...(legend.anchor ?? [0, 0]));
  return text;
}

function followNumber(model: LetterModel, live: LegendText) {
  const row = claimNumberRow(),
    font = live.font ?? 'bold';
  writeNumber(row, live.text, font);
  model.setRow(row);
  model.root.once('destroyed', () => releaseNumberRow(row));
  return { model, row, number: live.text, font };
}

export function createLettering() {
  glyphAtlas();
  const quads: LetterQuad[] = [],
    state: { live: LegendText | null } = { live: null };
  return {
    quads,
    add(text: LegendText, spec: DecalSpec) {
      quads.push(...legendQuads(text, spec));
      if (text.slots) state.live = text;
    },
    mount(parent: Container, yaw = 0) {
      const model = createLetterModel(currentLift());
      model.setQuads(quads);
      model.place(0, 0, yaw);
      model.root.label = LETTERING_LABEL;
      mounted.set(
        model.root,
        state.live
          ? followNumber(model, state.live)
          : { model, row: 0, number: '', font: 'bold' },
      );
      parent.addChild(model.root);
      return model;
    },
  };
}
export type Lettering = ReturnType<typeof createLettering>;

export const letteringOf = (node: Container) => mounted.get(node);

export function relayLettering(parent: Container, lettering: Lettering) {
  const root = parent.getChildByLabel(LETTERING_LABEL),
    entry = root && mounted.get(root);
  if (entry) entry.model.setQuads(lettering.quads);
  else lettering.mount(parent);
}

export function setLetteringNumber(object: Container, number: string) {
  const root = object.getChildByLabel(LETTERING_LABEL),
    entry = root && mounted.get(root);
  if (!entry?.row || entry.number === number) return false;
  entry.number = number;
  writeNumber(entry.row, number, entry.font);
  return true;
}

export function flatMatrix(spec: DecalSpec, sideView = false) {
  const at = (sideView ? g10SideProject : project)(spec.anchor);
  return new Matrix(
    Math.cos(spec.along) * spec.kx,
    sideView ? 0 : Math.sin(spec.along) * spec.kx,
    0,
    spec.kz * (sideView ? 1 : HEIGHT_SLANT),
    at.x,
    at.y,
  );
}

export function flatLegend(
  legend: LegendText,
  spec: DecalSpec,
  sideView = false,
) {
  const text = flatText(legend);
  text.setFromMatrix(flatMatrix(spec, sideView));
  return text;
}

export type Legends = ReturnType<typeof createLegends>;
export function createLegends(object: Container, sideView = false, limit = 0) {
  const live = gpuActive() && !sideView ? createLettering() : null;
  return {
    live,
    add(legend: LegendText, spec: DecalSpec) {
      if (live) live.add(legend, spec);
      else if (Math.cos(spec.along) > limit)
        object.addChild(flatLegend(legend, spec, sideView));
    },
    mount: (yaw = 0) => live?.mount(object, yaw),
  };
}

let published = '';
export function publishLetteringStats(element: HTMLElement) {
  const stats = { builds: letterBuilds(), writes: numberWrites() },
    key = JSON.stringify(stats);
  if (key === published) return;
  published = key;
  element.dataset.letteringStats = key;
}
