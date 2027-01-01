import type { Distribution, RegionDefinition } from './definition';

export function routesTo(d: Distribution, id: string) {
  const base = d.paths[id];
  if (!base) return [];
  return [base, ...(d.alternatives ?? []).filter((path) => path.at(-1) === id)];
}
export function stopRoutes(d: Distribution, id: string) {
  return [...Object.values(d.paths), ...(d.alternatives ?? [])].filter(
    (path) => path[0] === id,
  );
}
export function stopPartners(d: Distribution, id: string) {
  const others = stopRoutes(d, id).flatMap((p) => p.slice(1, 2));
  return [d.hub, ...new Set(others)];
}
export function commonPath(d: Distribution, targets: string[], first?: string) {
  const stops = [...new Set(targets)];
  return stops
    .flatMap((id) => routesTo(d, id))
    .filter(
      (path) =>
        (!first || first === path[0]) && stops.every((id) => path.includes(id)),
    )
    .sort((a, b) => a.length - b.length)[0];
}
export function receivingLength(r: RegionDefinition, id: string) {
  const tracks =
    r.places[id].yard?.tracks.filter((x) => x.roles.includes('receive')) ?? [];
  return Math.min(
    r.distribution.maxLength,
    Math.max(0, ...tracks.map((t) => t.length)),
  );
}
