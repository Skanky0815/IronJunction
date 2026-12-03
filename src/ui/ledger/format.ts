import type { Vehicle } from '../../shared/types';
import { vehicleCosts } from '../../simulation/prices';
import { clockMinutes } from '../app/derive';

const money = (digits: number) =>
  new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export function mark(value: number, digits = 2) {
  return `${money(digits).format(value)} M`;
}

export function tonnes(value: number) {
  return `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(value)} t`;
}

export function dayTime(time: number) {
  return `Tag ${Math.floor(time / 86400) + 1} · ${clockMinutes(time)}`;
}

export function costFacts(
  model: string,
  kind: Vehicle['kind'],
): [string, string][] {
  const { purchase, upkeep } = vehicleCosts(model, kind);
  return [
    ['Kaufpreis', mark(purchase, 0)],
    ['Unterhalt', `${mark(upkeep, upkeep % 1 ? 2 : 0)} je Betriebstag`],
  ];
}
