import { useState } from 'react';
import { brakeEquipment } from '../../simulation/freight-brakes';
import type { Vehicle } from '../../shared/types';

export function useBrakeCrew(initial: string[] = []) {
  const [brakemen, setBrakemen] = useState(initial);
  const removeBrake = (id: string) =>
    setBrakemen((list) => list.filter((x) => x !== id));
  const toggleBrake = (id: string) =>
    setBrakemen((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  return { brakemen, toggleBrake, removeBrake };
}

export type BrakeCrew = ReturnType<typeof useBrakeCrew>;

export function Brake(p: BrakeCrew & { v: Vehicle }) {
  const { v, brakemen, toggleBrake } = p;
  const weight = brakeEquipment(v).handWeight;
  if (!weight) return null;
  return (
    <label className="wagon-brake" title={`${weight} t Bremsgewicht`}>
      <input
        type="checkbox"
        aria-label={`Bremser auf ${v.number}`}
        checked={brakemen.includes(v.id)}
        onChange={() => toggleBrake(v.id)}
      />
      Bremser · {weight} t
    </label>
  );
}
