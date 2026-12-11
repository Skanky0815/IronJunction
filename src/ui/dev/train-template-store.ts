import type { ServiceFormation, ServiceId } from '../../shared/types';

export type TrainTemplate = ServiceFormation & {
  id: string;
  services: ServiceId[];
};

const KEY = 'ironjunction.trainTemplates';

function valid(t: unknown): t is TrainTemplate {
  const x = t as TrainTemplate;
  return (
    !!x &&
    typeof x.id === 'string' &&
    typeof x.name === 'string' &&
    typeof x.locomotive === 'string' &&
    Array.isArray(x.wagons) &&
    x.wagons.every((w) => typeof w === 'string') &&
    Array.isArray(x.services)
  );
}

export function loadTemplates(): TrainTemplate[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    return Array.isArray(raw) ? raw.filter(valid) : [];
  } catch {
    return [];
  }
}

export function storeTemplates(templates: TrainTemplate[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(templates));
    return true;
  } catch {
    return false;
  }
}

export function newTemplate(existing: TrainTemplate[]): TrainTemplate {
  let n = existing.length + 1;
  while (existing.some((t) => t.id === `vorlage-${n}`)) n++;
  return {
    id: `vorlage-${n}`,
    name: `Vorlage ${n}`,
    locomotive: 'Preußische T 11',
    wagons: ['pw3', 'c3'],
    services: [],
  };
}

export function moveWagon(wagons: string[], index: number, by: -1 | 1) {
  const target = index + by;
  if (target < 0 || target >= wagons.length) return wagons;
  const next = [...wagons];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function swapWagons(wagons: string[], a: number, b: number) {
  if (a === b || !wagons[a] || !wagons[b]) return wagons;
  const next = [...wagons];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export const formationOf = (t: TrainTemplate): ServiceFormation => ({
  name: t.name,
  locomotive: t.locomotive,
  wagons: t.wagons,
});
