import { saxBaggage } from '../shared/sax-baggage';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function saxBaggagePreview(id: 'sax241a' | 'sax241b' = 'sax241a') {
  return wagonVehicle(
    wagonClasses.find((c) => c.key === id)!,
    {
      id,
      number:
        'Pw4ü ' + (Number(saxBaggage.number) + (id === 'sax241b' ? 1 : 0)),
      administration: 'sachsen',
      owner: 'K.Sächs.Sts.E.B.',
    },
  );
}
export const saxLatePreview = () => saxBaggagePreview('sax241b');
