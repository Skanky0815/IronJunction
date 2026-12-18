import { parseAssetParams } from '../../rendering/asset-params-parse';
import type { VariantParams } from '../../rendering/asset-params';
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
      : 'hinzugefügte Bauteile';

function currentValue(v: VariantParams, c: Change): unknown {
  if (c.kind === 'part') return v.parts[c.id]?.[c.field];
  if (c.kind === 'anchor') return v.anchors[c.id] ?? null;
  return v.added;
}

function conflicts(v: VariantParams, changes: Change[]): Conflict[] {
  return changes
    .filter((c) => !same(currentValue(v, c), c.from))
    .map((c) => ({
      change: changeLabel(c),
      expected: c.from,
      found: currentValue(v, c) ?? null,
    }));
}

function apply(v: VariantParams, c: Change) {
  if (c.kind === 'part') v.parts[c.id][c.field] = c.to;
  else if (c.kind === 'added') v.added = c.to;
  else if (c.to) v.anchors[c.id] = c.to;
  else delete v.anchors[c.id];
}

const changed = (v: VariantParams, c: Change) =>
  !same(currentValue(v, c), c.to);

type Applied = { result: SaveResult; text?: string };

export function applySave(
  text: string,
  body: unknown,
  targets: EditTargets,
): Applied {
  try {
    const { request, target } = parseSaveRequest(body, targets);
    const doc = JSON.parse(text) as { variants: Record<string, VariantParams> };
    parseAssetParams(doc);
    const variant = doc.variants[request.variant];
    if (!variant) throw new InvalidRequest('Variante fehlt in der Datei');
    return write(doc, variant, request.changes, target.file);
  } catch (error) {
    const message = String((error as Error).message);
    return { result: { status: 'invalid', error: message } };
  }
}

function write(
  doc: { variants: Record<string, VariantParams> },
  variant: VariantParams,
  changes: Change[],
  file: string,
): Applied {
  const found = conflicts(variant, changes);
  if (found.length)
    return { result: { status: 'conflict', file, conflicts: found } };
  const effective = changes.filter((c) => changed(variant, c));
  effective.forEach((c) => apply(variant, c));
  parseAssetParams(doc);
  const result = { status: 'saved' as const, file, changed: effective.length };
  if (!effective.length) return { result };
  return { result, text: `${JSON.stringify(doc, null, 2)}\n` };
}
