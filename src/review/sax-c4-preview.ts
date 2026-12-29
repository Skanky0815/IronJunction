import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
export function saxC4(key: string, number: string) {
  return wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    { id: key, number, administration: 'sachsen', owner: 'K.Sächs.Sts.E.B.' },
  );
}
export const saxC4Preview = () => saxC4('sax3322', '3322');
export const saxOnePreview = () => saxC4('saxOne', '3323');

export const saxBCPreview = () => saxC4('saxBC', '1201');

export const saxABPreview = () => saxC4('saxAB', '201');

export const saxC13Preview = () => saxC4('saxC13', '3501');

export const saxBC97Preview = () => saxC4('saxBC97', '1101');

export const saxAB97Preview = () => saxC4('saxAB97', '101');
