import type { Oval } from './scenery';
export function ovalPoints({ x, y, rx, ry }: Oval, inset = 0) {
  if (rx <= inset || ry <= inset) throw new RangeError('Ungültiger Radius');
  return Array.from({ length: 40 }, (_, i) => {
    const angle = (i * Math.PI) / 20;
    return {
      x: x + (rx - inset) * Math.cos(angle),
      y: y + (ry - inset) * Math.sin(angle),
    };
  });
}
