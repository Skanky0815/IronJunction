import type { Part } from './modular/assembly';
import { point } from './modular/assembly';
import { OMK } from './omk-geometry';

export function omkLengthLayout(parts: Part[], length: number): Part[] {
  const extra = Math.max(0, length - OMK.length);
  if (!extra) return parts;
  return parts.map((p) => extendPart(p, extra));
}
function extendPart(p: Part, extra: number): Part {
  if (p.id === 'omk') return extendedRoot(p, extra);
  if (/^omk:(brake-|hand-brake|end:1$)/.test(p.id)) {
    const shapes = extendedPlatform(p, extra);
    return {
      ...p,
      origin: point(p.origin.x + extra, p.origin.y, p.origin.z),
      shapes,
    };
  }
  if (p.id !== 'omk:frame') return p;
  return {
    ...p,
    shapes: p.shapes.map((s) => {
      if (s.kind !== 'box') return s;
      if (s.size.x > 6)
        return { ...s, size: point(s.size.x + extra, s.size.y, s.size.z) };
      if (s.from.x > 3.8)
        return { ...s, from: point(s.from.x + extra, s.from.y, s.from.z) };
      return s;
    }),
  };
}
function extendedRoot(p: Part, extra: number): Part {
  return {
    ...p,
    origin: point(p.origin.x - extra / 2),
    anchors: Object.fromEntries(
      Object.entries(p.anchors!).map(([id, a]) => [
        id,
        /^(coupling|buffer|shunter).*Front/.test(id)
          ? point(a.x + extra, a.y, a.z)
          : id === 'center'
            ? point(a.x + extra / 2, a.y, a.z)
            : a,
      ]),
    ),
  };
}

function extendedPlatform(p: Part, extra: number) {
  if (p.id !== 'omk:brake-platform') return p.shapes;
  return p.shapes.map((s, i) =>
    i === 0 && s.kind === 'box'
      ? {
          ...s,
          from: point(s.from.x - extra, s.from.y, s.from.z),
          size: point(s.size.x + extra, s.size.y, s.size.z),
        }
      : s,
  );
}
