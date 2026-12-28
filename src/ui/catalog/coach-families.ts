import { localCars } from '../../shared/bay-local-spec';
import { bavarianCoaches } from '../../shared/bay-express';
export const COACH_FAMILIES = [
  {
    id: 'bay-express',
    title: 'Bayerische Schnellzugwagen',
    keys: Object.keys(bavarianCoaches),
  },
  {
    id: 'bay-local',
    title: 'Bayerische Lokalbahnwagen',
    keys: Object.keys(localCars),
  },
  {
    id: 'mail',
    title: 'Bahnpostwagen',
    keys: ['post', 'post4u', 'pwpost', 'pwpostl'],
  },
  {
    id: 'baggage-four-axle',
    title: 'Vierachsige Gepäckwagen',
    keys: ['pw4u', 'pw4', 'bay06'],
  },
  {
    id: 'corridor-three-axle',
    title: 'Dreiachsige Durchgangswagen',
    keys: ['sax503', 'pr1184', 'bay1270'],
  },
  {
    id: 'corridor-four-axle',
    title: 'Vierachsige Durchgangswagen',
    keys: [
      'ab4u',
      'b4u',
      'bc4u',
      'c4u',
      'sax09',
      'sax10',
      'sax250',
      'sax1808',
      'sax64',
      'sax1047',
      'sax24',
      'sax959',
    ],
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
