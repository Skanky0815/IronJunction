import type { RegionDefinition } from './definition';
export function location(r: RegionDefinition, id: string) {
  const place = r.places[id] ?? r.borders.find((b) => b.id === id);
  if (!place) throw Error('Unbekannter Ort in ' + r.name + ' · ' + id);
  return place;
}
export function segment(r: RegionDefinition, from: string, to: string) {
  const line = r.lines.find(
    (l) => (l.a === from && l.b === to) || (l.b === from && l.a === to),
  );
  const edge =
    line ??
    r.borders.find(
      (b) => (b.id === from && b.via === to) || (b.id === to && b.via === from),
    );
  if (!edge)
    throw Error('Fehlende Strecke in ' + r.name + ' · ' + from + ' – ' + to);
  return edge;
}
export function distance(r: RegionDefinition, path: readonly string[]) {
  return path
    .slice(1)
    .reduce((sum, id, i) => sum + segment(r, path[i], id).meters, 0);
}
export function travelSeconds(
  r: RegionDefinition,
  from: string,
  to: string,
  speed: number,
) {
  return Math.ceil((segment(r, from, to).meters * 3.6) / speed);
}
