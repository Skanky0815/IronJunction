import type { Face } from './modular/mesh';
export function mergeG81SideFaces(fixed: Face[], moving: Face[]) {
  const faces: Face[] = [];
  let a = 0,
    b = 0;
  while (a < fixed.length && b < moving.length) {
    faces.push(fixed[a].depth <= moving[b].depth ? fixed[a++] : moving[b++]);
  }
  return [...faces, ...fixed.slice(a), ...moving.slice(b)];
}
