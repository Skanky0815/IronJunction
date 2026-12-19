import { BOX_FIELDS, roundParam } from '../../rendering/asset-params';
import type { VariantParams } from '../../rendering/asset-params';
import type { Vec3 } from '../../rendering/modular/assembly';
import type { Change } from './editor-save-types';
import type { Target } from './editor-edit';

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function partChanges(original: VariantParams, draft: VariantParams): Change[] {
  return Object.entries(draft.parts).flatMap(([id, box]) =>
    BOX_FIELDS.filter((f) => original.parts[id]?.[f] !== box[f]).map(
      (field): Change => ({
        kind: 'part',
        id,
        field,
        from: original.parts[id][field],
        to: box[field],
      }),
    ),
  );
}

function anchorChanges(
  original: VariantParams,
  draft: VariantParams,
): Change[] {
  const ids = new Set([
    ...Object.keys(original.anchors),
    ...Object.keys(draft.anchors),
  ]);
  return [...ids]
    .filter((id) => !same(original.anchors[id], draft.anchors[id]))
    .map((id) => ({
      kind: 'anchor',
      id,
      from: original.anchors[id] ?? null,
      to: draft.anchors[id] ?? null,
    }));
}

function overrideChanges(
  original: VariantParams,
  draft: VariantParams,
): Change[] {
  const before = original.overrides ?? {},
    after = draft.overrides ?? {};
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((id) => !same(before[id], after[id]))
    .map((id) => ({
      kind: 'override',
      id,
      from: before[id] ?? null,
      to: after[id] ?? null,
    }));
}

export function diffChanges(original: VariantParams, draft: VariantParams) {
  const changes = [
    ...partChanges(original, draft),
    ...anchorChanges(original, draft),
  ];
  if (!same(original.added, draft.added))
    changes.push({ kind: 'added', from: original.added, to: draft.added });
  return [...changes, ...overrideChanges(original, draft)];
}

function addedCount(original: VariantParams, draft: VariantParams) {
  const ids = new Set([...original.added, ...draft.added].map((a) => a.id));
  const find = (p: VariantParams, id: string) =>
    p.added.find((a) => a.id === id);
  return [...ids].filter((id) => !same(find(original, id), find(draft, id)))
    .length;
}

export function changeCount(original: VariantParams, draft: VariantParams) {
  return (
    partChanges(original, draft).length +
    overrideChanges(original, draft).length +
    anchorChanges(original, draft).length +
    addedCount(original, draft)
  );
}

export function resetTarget(
  original: VariantParams,
  draft: VariantParams,
  target: Target,
): VariantParams {
  if (target.kind === 'override')
    return resetOverride(original, draft, target.key ?? target.id);
  if (target.kind === 'param')
    return {
      ...draft,
      parts: { ...draft.parts, [target.key]: original.parts[target.key] },
    };
  const before = original.added.find((a) => a.id === target.id);
  const added = before
    ? draft.added.map((a) => (a.id === target.id ? before : a))
    : draft.added.filter((a) => a.id !== target.id);
  return { ...draft, added };
}

function resetOverride(
  original: VariantParams,
  draft: VariantParams,
  id: string,
) {
  const overrides = { ...draft.overrides };
  const before = original.overrides?.[id];
  if (before) overrides[id] = before;
  else delete overrides[id];
  return { ...draft, overrides };
}

export function withAnchor(draft: VariantParams, id: string, p: Vec3 | null) {
  const anchors = { ...draft.anchors };
  if (p)
    anchors[id] = {
      x: roundParam(p.x),
      y: roundParam(p.y),
      z: roundParam(p.z),
    };
  else delete anchors[id];
  return { ...draft, anchors };
}

export const resetAnchor = (
  original: VariantParams,
  draft: VariantParams,
  id: string,
) => withAnchor(draft, id, original.anchors[id] ?? null);
