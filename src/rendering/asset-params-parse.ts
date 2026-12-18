import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { BOX_FIELDS, boxFieldInRange } from './asset-params';
import type {
  AddedPart,
  AddedSource,
  AssetParams,
  BoxParams,
  Shape,
  VariantParams,
} from './asset-params';

type Raw = Record<string, unknown>;
const fail = (path: string): never => {
  throw Error(`Ungültige Assetparameter: ${path}`);
};
const record = (v: unknown, path: string): Raw =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : fail(path);
const list = (v: unknown, path: string): unknown[] =>
  Array.isArray(v) ? v : fail(path);
const number = (v: unknown, path: string): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fail(path);
const text = (v: unknown, path: string): string =>
  typeof v === 'string' && v.length > 0 && v.length < 120 ? v : fail(path);

export function parseVec(v: unknown, path: string): Vec3 {
  const r = record(v, path);
  return point(
    number(r.x, `${path}.x`),
    number(r.y, `${path}.y`),
    number(r.z, `${path}.z`),
  );
}

export function parseBoxParams(v: unknown, path: string): BoxParams {
  const r = record(v, path);
  const entries = BOX_FIELDS.map((field) => {
    const value = number(r[field], `${path}.${field}`);
    if (!boxFieldInRange(field, value)) fail(`${path}.${field}`);
    return [field, value];
  });
  return Object.fromEntries(entries) as BoxParams;
}

export function parseShape(v: unknown, path: string): Shape {
  const r = record(v, path),
    color = number(r.color, `${path}.color`);
  if (r.kind === 'box')
    return {
      kind: 'box',
      from: parseVec(r.from, `${path}.from`),
      size: parseVec(r.size, `${path}.size`),
      color,
    };
  if (r.kind === 'tube')
    return {
      kind: 'tube',
      from: parseVec(r.from, `${path}.from`),
      to: parseVec(r.to, `${path}.to`),
      radius: number(r.radius, `${path}.radius`),
      color,
    };
  if (r.kind !== 'surface') fail(`${path}.kind`);
  const points = list(r.points, `${path}.points`);
  return {
    kind: 'surface',
    points: points.map((p, i) => parseVec(p, `${path}.points.${i}`)),
    color,
  };
}

function parseSource(v: unknown, path: string): AddedSource {
  const r = record(v, path);
  if (r.kind === 'box' || r.kind === 'cylinder')
    return {
      kind: r.kind,
      size: parseVec(r.size, `${path}.size`),
      color: number(r.color, `${path}.color`),
    };
  const ref = text(r.ref, `${path}.ref`);
  if (r.kind === 'link') return { kind: 'link', ref };
  if (r.kind !== 'copy') fail(`${path}.kind`);
  const shapes = list(r.shapes, `${path}.shapes`);
  return {
    kind: 'copy',
    ref,
    shapes: shapes.map((s, i) => parseShape(s, `${path}.shapes.${i}`)),
  };
}

export function parseAddedPart(v: unknown, path: string): AddedPart {
  const r = record(v, path);
  const id = text(r.id, `${path}.id`);
  if (!/^[a-z0-9-]+$/.test(id)) fail(`${path}.id`);
  return {
    id,
    label: text(r.label, `${path}.label`),
    origin: parseVec(r.origin, `${path}.origin`),
    source: parseSource(r.source, `${path}.source`),
  };
}

export function parseVariantParams(v: unknown, path: string): VariantParams {
  const r = record(v, path);
  const parts = Object.entries(record(r.parts, `${path}.parts`));
  const anchors = Object.entries(record(r.anchors, `${path}.anchors`));
  return {
    parts: Object.fromEntries(
      parts.map(([id, p]) => [id, parseBoxParams(p, `${path}.parts.${id}`)]),
    ),
    anchors: Object.fromEntries(
      anchors.map(([id, p]) => [id, parseVec(p, `${path}.anchors.${id}`)]),
    ),
    added: list(r.added, `${path}.added`).map((p, i) =>
      parseAddedPart(p, `${path}.added.${i}`),
    ),
  };
}

export function parseAssetParams(v: unknown): AssetParams {
  const variants = Object.entries(
    record(record(v, 'params').variants, 'variants'),
  );
  if (!variants.length) fail('variants');
  return {
    variants: Object.fromEntries(
      variants.map(([id, p]) => [id, parseVariantParams(p, `variants.${id}`)]),
    ),
  };
}
