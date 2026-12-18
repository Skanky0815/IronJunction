import { point } from '../../rendering/modular/assembly';
import type {
  AddedPart,
  AddedSource,
  VariantParams,
} from '../../rendering/asset-params';
import { PART_LIBRARY } from '../../rendering/part-library';

export type AddChoice =
  { kind: 'box' } | { kind: 'cylinder' } | { kind: 'link'; ref: string };
const PRIMITIVE_COLOR = 0x5d6457;

function uniqueId(draft: VariantParams, base: string) {
  const taken = new Set(draft.added.map((a) => a.id));
  let n = 1;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

type Made = { source: AddedSource; label: string; base: string };
const PRIMITIVES: Record<'box' | 'cylinder', Made> = {
  box: {
    source: { kind: 'box', size: point(0.4, 0.4, 0.4), color: PRIMITIVE_COLOR },
    label: 'Quader',
    base: 'quader',
  },
  cylinder: {
    source: {
      kind: 'cylinder',
      size: point(0.6, 0.2, 0.2),
      color: PRIMITIVE_COLOR,
    },
    label: 'Zylinder',
    base: 'zylinder',
  },
};

function sourceOf(choice: AddChoice): Made {
  if (choice.kind !== 'link') return PRIMITIVES[choice.kind];
  const entry = PART_LIBRARY[choice.ref];
  const base = choice.ref
    .split(':')
    .pop()!
    .replace(/[^a-z0-9-]/g, '');
  const label = entry ? `${entry.label} · ${entry.asset}` : choice.ref;
  return { source: { kind: 'link', ref: choice.ref }, label, base };
}

export function addPart(draft: VariantParams, choice: AddChoice) {
  const { source, label, base } = sourceOf(choice);
  const origin = choice.kind === 'link' ? point() : point(-0.2, -0.2, 1.3);
  const part: AddedPart = { id: uniqueId(draft, base), label, origin, source };
  return { params: { ...draft, added: [...draft.added, part] }, id: part.id };
}

export const removeAdded = (
  draft: VariantParams,
  id: string,
): VariantParams => ({
  ...draft,
  added: draft.added.filter((a) => a.id !== id),
});
