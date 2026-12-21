import { localCars } from '../../shared/bay-local-spec';
import { bayCars } from '../../shared/bay-coach-step';
export const COACH_FAMILIES = [
  {
    id: 'bay-express',
    title: 'Bayerische Schnellzugwagen',
    keys: Object.keys(bayCars),
  },
  {
    id: 'bay-local',
    title: 'Bayerische Lokalbahnwagen',
    keys: [...Object.keys(localCars), 'pwpostl', 'gwl'],
  },
  { id: 'mail', title: 'Bahnpostwagen', keys: ['post', 'post4u', 'pwpost'] },
  {
    id: 'baggage-four-axle',
    title: 'Vierachsige Gepäckwagen',
    keys: ['pw4u', 'pw4'],
  },
  {
    id: 'corridor-four-axle',
    title: 'Vierachsige Durchgangswagen',
    keys: ['ab4u', 'b4u', 'bc4u', 'c4u'],
  },
  {
    id: 'compartment-three-axle',
    title: 'Dreiachsige Abteilwagen',
    keys: ['ab3', 'b3', 'bc3', 'c3', 'd3'],
  },
  {
    id: 'compartment-four-axle',
    title: 'Vierachsige Abteilwagen',
    keys: ['cc', 'abc4', 'ab4'],
  },
];
export const coachFamily = (key: string) =>
  COACH_FAMILIES.find((f) => f.keys.includes(key));
