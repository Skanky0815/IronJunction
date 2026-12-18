import { parseAssetParams } from '../../rendering/asset-params-parse';
import type { VariantParams } from '../../rendering/asset-params';
import { readOverrides } from '../../rendering/part-overrides';
import { InvalidRequest, parseSaveRequest } from './editor-save-request';
import type { EditTargets } from './editor-targets';
import type { Change, Conflict, SaveResult } from './editor-save-types';

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export const changeLabel = (c: Change) =>
  c.kind === 'part'
    ? `${c.id}.${c.field}`
    : c.kind === 'anchor'
      ? `anker:${c.id}`
      : c.kind === 'override'
        ? `bauteil:${c.id}`
        : 'hinzugefügte Bauteile';

type Doc = {
  overrides?: Record<string, unknown>;
  variants?: Record<string, VariantParams>;
};

function variantOf(doc: Doc, id: string) {
  const v = doc.variants?.[id];
  if (!v) throw new InvalidRequest('Variante fehlt in der Datei');
  return v;
}

function currentValue(doc: Doc, variant: string, c: Change): unknown {
  if (c.kind === 'override') return doc.overrides?.[c.id] ?? null;
  const v = variantOf(doc, variant);
  if (c.kind === 'part') return v.parts[c.id]?.[c.field];
  if (c.kind === 'anchor') return v.anchors[c.id] ?? null;
  return v.added;
}

function conflicts(doc: Doc, variant: string, changes: Change[]): Conflict[] {
  return changes
    .filter((c) => !same(currentValue(doc, variant, c), c.from))
    .map((c) => ({
      change: changeLabel(c),
      expected: c.from,
      found: currentValue(doc, variant, c) ?? null,
    }));
}

function applyOverride(doc: Doc, id: string, to: unknown) {
  const overrides = (doc.overrides ??= {});
  if (to) overrides[id] = to;
  else delete overrides[id];
}

function apply(doc: Doc, variant: string, c: Change) {
  if (c.kind === 'override') return applyOverride(doc, c.id, c.to);
  const v = variantOf(doc, variant);
  if (c.kind === 'part') v.parts[c.id][c.field] = c.to;
  else if (c.kind === 'added') v.added = c.to;
  else if (c.to) v.anchors[c.id] = c.to;
  else delete v.anchors[c.id];
}

type Applied = { result: SaveResult; text?: string };

function validate(doc: Doc) {
  if (doc.variants) parseAssetParams(doc);
  readOverrides(doc);
}

export function applySave(
  text: string,
  body: unknown,
  targets: EditTargets,
): Applied {
  try {
    const { request, target } = parseSaveRequest(body, targets);
    const doc = JSON.parse(text) as Doc;
    validate(doc);
    return write(doc, request.variant, request.changes, target.file);
  } catch (error) {
    const message = String((error as Error).message);
    return { result: { status: 'invalid', error: message } };
  }
}

function write(
  doc: Doc,
  variant: string,
  changes: Change[],
  file: string,
): Applied {
  const found = conflicts(doc, variant, changes);
  if (found.length)
    return { result: { status: 'conflict', file, conflicts: found } };
  const effective = changes.filter(
    (c) => !same(currentValue(doc, variant, c), c.to),
  );
  effective.forEach((c) => apply(doc, variant, c));
  validate(doc);
  const result = { status: 'saved' as const, file, changed: effective.length };
  if (!effective.length) return { result };
  return { result, text: `${JSON.stringify(doc, null, 2)}\n` };
}
