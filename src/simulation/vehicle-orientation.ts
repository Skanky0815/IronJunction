/** Stable seeded choice made only when creating a wagon, never while rendering or loading. */
export function initialWagonFacing(id: string, seed = 294691): 1 | -1 {
  let hash = seed >>> 0;
  for (const character of id) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  return (hash >>> 0) % 2 === 0 ? 1 : -1;
}
