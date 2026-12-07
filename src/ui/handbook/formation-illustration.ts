import { placedT3Parts } from '../../rendering/t3-model';
import { T3 } from '../../rendering/t3-spec';
import { placedPwParts } from '../../rendering/pw-model';
import { PW } from '../../rendering/pw-spec';
import { placedG10Parts } from '../../rendering/g10-model';
import type { PlacedPart } from '../../rendering/modular/assembly';

export type FormationExampleVehicle = 't3' | 'pwg' | 'g' | 'braked';
type Model = {
  parts: PlacedPart[];
  length: number;
  center: number;
  label: string;
  served: boolean;
};
let models: Record<FormationExampleVehicle, Model> | undefined;

function exampleModels() {
  return (models ??= {
    t3: model(placedT3Parts(Math.PI), T3.length, T3.center, 'Lok'),
    pwg: model(placedPwParts(), PW.length, 0, 'Pwg', true),
    g: model(placedG10Parts('plain'), 9.3, 0, 'G'),
    braked: model(placedG10Parts('closed'), 9.6, 0.15, 'G · Bremserhaus', true),
  });
}

function model(
  parts: PlacedPart[],
  length: number,
  center: number,
  label: string,
  served = false,
): Model {
  return { parts, length, center, label, served };
}

export function formationLabels(types: FormationExampleVehicle[]) {
  return types.map((type) => exampleModels()[type]);
}

export function formationIllustration(types: FormationExampleVehicle[]) {
  const vehicles = formationLabels(types);
  const length = vehicles.reduce((sum, vehicle) => sum + vehicle.length, 0);
  let x = -length / 2;
  const parts = vehicles.flatMap((vehicle) => {
    const offset = x + vehicle.length / 2 - vehicle.center;
    x += vehicle.length;
    return vehicle.parts.map((part) => ({
      ...part,
      position: { ...part.position, x: part.position.x + offset },
    }));
  });
  return { parts, length, vehicles };
}
