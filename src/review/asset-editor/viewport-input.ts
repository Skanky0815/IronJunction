import type { EditorContextValue } from './editor-context';
import type { ViewportInput } from './viewport/viewport';
import { boundsCentre } from './editor-geometry';
import { dragAxes } from './viewport/viewport-handles';

function lines(ctx: EditorContextValue): ViewportInput['lines'] {
  const { state, derived, view } = ctx;
  const own = state.selected ? derived.bounds.get(state.selected) : null;
  if (!own || view.options.tool !== 'measure') return [];
  const from = boundsCentre(own);
  const result = [{ from: { ...from, z: own.min.z }, to: { ...from, z: 0 } }];
  const target = state.measureTarget
    ? derived.bounds.get(state.measureTarget)
    : null;
  if (target) result.push({ from, to: boundsCentre(target) });
  return result;
}

function template(ctx: EditorContextValue): ViewportInput['template'] {
  const t = ctx.view.template;
  if (!ctx.view.options.template || !t.image) return null;
  return {
    image: t.image,
    opacity: t.opacity,
    scale: t.scale,
    offset: t.offset,
    calibrating: t.calibrating,
  };
}

function collisions(ctx: EditorContextValue) {
  if (!ctx.view.options.collisions) return [];
  const ids = new Set(ctx.derived.collisions.flatMap((c) => [c.a, c.b]));
  return [...ids].flatMap((id) => ctx.derived.bounds.get(id) ?? []);
}

function handles(ctx: EditorContextValue): ViewportInput['handles'] {
  const axes = dragAxes(ctx.view.options.view);
  const id = ctx.state.selected;
  if (!axes.length || !id || !ctx.derived.target) return null;
  const bounds = ctx.derived.bounds.get(id);
  return bounds ? { bounds, axes } : null;
}

function dragInput(ctx: EditorContextValue) {
  const { options } = ctx.view;
  return {
    handles: handles(ctx),
    dragView: options.view,
    anchorsDraggable: options.anchors && ctx.asset.editable,
    bodyId: ctx.derived.target ? ctx.state.selected : null,
  };
}

export function viewportInput(ctx: EditorContextValue): ViewportInput {
  const { state, derived, view } = ctx;
  const { options } = view;
  const box = derived.box;
  return {
    parts: derived.parts,
    ghost:
      options.compare === 'overlay'
        ? derived.reference.filter((p) => derived.edited.has(p.id))
        : [],
    side: options.compare === 'side' ? derived.reference : null,
    selected: state.selected,
    highlight: options.highlight,
    anchors: options.anchors
      ? Object.entries(derived.anchors.positions).map(([id, at]) => ({
          id,
          at,
        }))
      : [],
    selectedAnchor: state.anchor,
    figures: derived.anchors.figures,
    collisions: collisions(ctx),
    lines: lines(ctx),
    modelOpacity: template(ctx) ? view.template.modelOpacity : 1,
    template: template(ctx),
    railSpan: box ? [box.min.x - 1, box.max.x + 1] : [-6, 6],
    ...dragInput(ctx),
  };
}
