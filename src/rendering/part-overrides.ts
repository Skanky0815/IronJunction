import type { Part } from './modular/assembly';
import type { OverrideBox, PartOverride } from './modular/shape-override';
import { fitShapes } from './modular/shape-transform';
import { familyOf, PARAM_FILES } from './param-files';

export type PartOverrides = Record<string, PartOverride>;
const FIELDS = ['x', 'y', 'z', 'length', 'width', 'height'] as const;
const scoped = new Map<string, PartOverrides | null>();
let saved: Map<string, PartOverrides> | null = null;
let recorder: Map<string, string> | null = null;

const finite = (v: unknown, keys: readonly string[]) =>
  !!v &&
  typeof v === 'object' &&
  keys.every((k) => Number.isFinite((v as Record<string, unknown>)[k]));
const isBox = (v: unknown): v is OverrideBox => finite(v, FIELDS);

function readEntry(id: string, v: unknown): PartOverride {
  if (isBox(v)) return { box: v };
  const e = (v ?? {}) as PartOverride;
  const shiftOk = e.shift === undefined || finite(e.shift, ['x', 'y', 'z']);
  const boxOk = e.box === undefined || isBox(e.box);
  if (!v || typeof v !== 'object' || !shiftOk || !boxOk || (!e.shift && !e.box))
    throw Error(`Ungültige Bauteilüberschreibung: ${id}`);
  return e;
}

export function readOverrides(data: unknown): PartOverrides {
  const raw = (data as { overrides?: unknown } | null)?.overrides ?? {};
  if (typeof raw !== 'object' || Array.isArray(raw))
    throw Error('Ungültige Bauteilüberschreibungen');
  return Object.fromEntries(
    Object.entries(raw).map(([id, v]) => [id, readEntry(id, v)]),
  );
}

function readSaved() {
  return new Map(
    Object.entries(PARAM_FILES).map(([id, f]) => [id, readOverrides(f.data)]),
  );
}

export function partOverrides(assembly: string): PartOverrides | undefined {
  const family = familyOf(assembly);
  if (scoped.has(family)) return scoped.get(family) ?? undefined;
  return (saved ??= readSaved()).get(family);
}

export function withPartOverrides<T>(
  family: string,
  overrides: PartOverrides | null,
  run: () => T,
): T {
  const had = scoped.has(family),
    before = scoped.get(family);
  scoped.set(family, overrides);
  try {
    return run();
  } finally {
    if (had) scoped.set(family, before ?? null);
    else scoped.delete(family);
  }
}

export function recordOwners<T>(run: () => T) {
  const outer = recorder;
  const owners = new Map<string, string>();
  recorder = owners;
  try {
    return { value: run(), owners };
  } finally {
    recorder = outer;
  }
}

const keep = (part: Part) => part;

export function partFitter(assembly: string): (part: Part) => Part {
  const overrides = partOverrides(assembly),
    notes = recorder;
  if (!overrides && !notes) return keep;
  return (part) => {
    if (notes && !notes.has(part.id)) notes.set(part.id, assembly);
    const entry = overrides?.[part.id];
    return entry ? applyOverride(part, entry) : part;
  };
}

function applyOverride(part: Part, { shift, box }: PartOverride): Part {
  const shapes =
    box && part.shapes.length ? fitShapes(part.shapes, box) : part.shapes;
  const o = part.origin;
  const origin = shift
    ? { x: o.x + shift.x, y: o.y + shift.y, z: o.z + shift.z }
    : o;
  return { ...part, origin, shapes };
}
