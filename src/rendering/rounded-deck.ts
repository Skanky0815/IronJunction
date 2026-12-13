import { point } from './modular/assembly';
import { surface } from './platform-primitives';
export function roundedDeck(
  bottomZ: number,
  topZ: number,
  color: number,
  halfLength: number,
  halfWidth: number,
) {
  const bottom = footprint(bottomZ, halfLength, halfWidth);
  const top = bottom.map((p) => ({ ...p, z: topZ }));
  return [
    surface([...bottom].reverse(), color),
    surface(top, color),
    ...bottom.map((p, i) => {
      const next = (i + 1) % bottom.length;
      return surface([p, bottom[next], top[next], top[i]], color);
    }),
  ];
}
function footprint(z: number, halfLength: number, halfWidth: number) {
  const radius = 0.055;
  return Array.from({ length: 4 }, (_, i) => {
    const x = (i === 0 || i === 3 ? 1 : -1) * (halfLength - radius);
    const y = (i < 2 ? 1 : -1) * (halfWidth - radius);
    return Array.from({ length: 7 }, (_, j) => {
      const a = (i * Math.PI) / 2 + (j * Math.PI) / 12;
      return point(x + radius * Math.cos(a), y + radius * Math.sin(a), z);
    });
  }).flat();
}
