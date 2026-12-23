import { ptlModels } from '../shared/ptl-geometry';
import { railways } from '../shared/railways';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';

export function glaskasten(administration: 'bayern' | 'preussen') {
  const spec = locomotiveClass(ptlModels[administration])!;
  return {
    ...locomotiveVehicle(spec, 'ptl-' + administration, spec.number),
    owner: railways[administration],
  };
}
