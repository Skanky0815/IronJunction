import { useState } from 'react';
import type { transferChoice } from '../../simulation/neighbour-stock-dispatch';

export type ReadyVehicle = ReturnType<typeof transferChoice>[number];
export type StockChoice = ReturnType<typeof useStockChoice>;

export function countText(picked: ReadyVehicle[]) {
  if (picked.every((v) => v.vehicle.kind !== 'locomotive'))
    return `${picked.length} Wagen`;
  return `${picked.length} ${picked.length === 1 ? 'Fahrzeug' : 'Fahrzeuge'}`;
}

function wanted({ source, destination }: ReadyVehicle) {
  return source === 'purchase' || (source === 'stock' && destination !== null);
}

export function useStockChoice(vehicles: ReadyVehicle[]) {
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const checked = (v: ReadyVehicle) => changed[v.id] ?? wanted(v);
  function set(list: ReadyVehicle[], on: boolean) {
    const next = Object.fromEntries(list.map((v) => [v.id, on]));
    setChanged((before) => ({ ...before, ...next }));
  }
  return {
    checked,
    set,
    toggle: (v: ReadyVehicle) => set([v], !checked(v)),
    picked: vehicles.filter(checked),
    reset: () => setChanged({}),
  };
}
