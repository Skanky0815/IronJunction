import {
  BOX_FIELDS,
  boxFieldInRange,
  roundParam,
  PARAM_LIMITS,
} from '../../rendering/asset-params';
import type { BoxField } from '../../rendering/asset-params';
import {
  parseAddedPart,
  parseBoxParams,
  parseVec,
} from '../../rendering/asset-params-parse';
import type { Vec3 } from '../../rendering/modular/assembly';
import type { EditTarget, EditTargets } from './editor-targets';
import type { Change, SaveRequest } from './editor-save-types';
import type { PartOverride } from '../../rendering/modular/shape-override';
import { canonicalOverride } from './editor-override';

type Raw = Record<string, unknown>;
export class InvalidRequest extends Error {}
const fail = (message: string): never => {
  throw new InvalidRequest(message);
};
const record = (v: unknown, what: string): Raw =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : fail(what);
const MAX_CHANGES = 200;

export function parseSaveRequest(body: unknown, targets: EditTargets) {
  const r = record(body, 'Anfrage');
  const asset = typeof r.asset === 'string' ? r.asset : fail('Asset fehlt');
  const target = targets.asset(asset) ?? fail(`Unbekanntes Asset: ${asset}`);
  const variant = String(r.variant);
  if (!target.variants.includes(variant))
    fail(`Unbekannte Variante: ${variant}`);
  if (!Array.isArray(r.changes) || !r.changes.length) fail('Keine Änderungen');
  const raw = r.changes as unknown[];
  if (raw.length > MAX_CHANGES) fail('Zu viele Änderungen');
  const changes = raw.map((c) => parseChange(c, target, targets.library));
  const request: SaveRequest = { asset, variant, changes };
  return { request, target };
}

function parseChange(
  v: unknown,
  target: EditTarget,
  library: string[],
): Change {
  const r = record(v, 'Änderung');
  if (r.kind === 'part') return parsePartChange(r, target);
  if (r.kind === 'anchor') return parseAnchorChange(r, target);
  if (r.kind === 'added') return parseAddedChange(r, library);
  if (r.kind === 'override') return parseOverrideChange(r, target);
  return fail('Unbekannte Änderungsart');
}

function parsePartChange(r: Raw, target: EditTarget): Change {
  const id = String(r.id),
    field = r.field as BoxField;
  if (!target.parts.includes(id)) fail(`Bauteil nicht freigegeben: ${id}`);
  if (!BOX_FIELDS.includes(field)) fail(`Unbekanntes Maß: ${String(r.field)}`);
  if (typeof r.from !== 'number' || typeof r.to !== 'number')
    fail(`Maß ohne Zahl: ${id}.${field}`);
  const to = roundParam(r.to as number);
  if (!boxFieldInRange(field, to))
    fail(`Wert außerhalb des Bereichs: ${id}.${field}`);
  return { kind: 'part', id, field, from: r.from as number, to };
}

const anchorPoint = (v: unknown, id: string): Vec3 | null => {
  if (v === null) return null;
  const p = parseVec(v, id);
  if ([p.x, p.y, p.z].some((n) => Math.abs(n) > PARAM_LIMITS.position))
    fail(`Anker außerhalb des Bereichs: ${id}`);
  return { x: roundParam(p.x), y: roundParam(p.y), z: roundParam(p.z) };
};

function parseAnchorChange(r: Raw, target: EditTarget): Change {
  const id = String(r.id);
  if (!target.anchors.includes(id)) fail(`Unbekannter Anker: ${id}`);
  return {
    kind: 'anchor',
    id,
    from: anchorPoint(r.from, id),
    to: anchorPoint(r.to, id),
  };
}

function parseAddedList(v: unknown, library: string[]) {
  if (!Array.isArray(v)) return fail('Bauteilliste fehlt');
  const parts = v.map((p, i) => parseAddedPart(p, `added.${i}`));
  if (new Set(parts.map((p) => p.id)).size !== parts.length)
    fail('Doppelte Bauteilkennung');
  for (const p of parts)
    if ('ref' in p.source && !library.includes(p.source.ref))
      fail(`Unbekanntes Bibliotheksteil: ${p.source.ref}`);
  return parts;
}

function parseAddedChange(r: Raw, library: string[]): Change {
  return {
    kind: 'added',
    from: parseAddedList(r.from, library),
    to: parseAddedList(r.to, library),
  };
}

function overrideEntry(v: unknown, id: string): PartOverride | null {
  if (v === null) return null;
  const r = record(v, `override:${id}`);
  const shift = r.shift === undefined ? undefined : anchorPoint(r.shift, id)!;
  const box =
    r.box === undefined ? undefined : parseBoxParams(r.box, `override:${id}`);
  if (!shift && !box) fail(`Leere Bauteilüberschreibung: ${id}`);
  return canonicalOverride({ shift, box });
}

function parseOverrideChange(r: Raw, target: EditTarget): Change {
  const id = String(r.id);
  if (!target.overrides.includes(id)) fail(`Bauteil nicht bearbeitbar: ${id}`);
  return {
    kind: 'override',
    id,
    from: overrideEntry(r.from, id),
    to: overrideEntry(r.to, id),
  };
}
