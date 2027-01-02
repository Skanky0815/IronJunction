import { prussianKeys } from '../../shared/prussian-three-axle';
import { summerCars } from '../../shared/saxon-summer';
import { prLocalKeys, prVan, prCompartment } from '../../shared/pr-local';
import { badenCars } from '../../shared/baden-local';
import { earlyKeys } from '../../shared/wue-early';
import {
  twoAxleCompartments,
  fourAxleCompartments,
} from '../../shared/coach-templates';
import {
  localCars,
  americanCars,
  swabianCars,
} from '../../shared/bay-local-spec';
import { bavarianCoaches } from '../../shared/bay-express';
import { salonKeys } from '../../shared/three-axle-coaches';
export const COACH_FAMILIES = [
  { id: 'old-salon', title: 'Oldenburgische Salonwagen', keys: [...salonKeys] },
  {
    id: 'sax-summer',
    title: 'Sächsische Sommerwagen',
    keys: Object.keys(summerCars),
  },
  {
    id: 'bay-express',
    title: 'Bayerische Schnellzugwagen',
    keys: Object.keys(bavarianCoaches),
  },
  {
    id: 'bay-local',
    title: 'Bayerische Lokalbahnwagen',
    keys: [...Object.keys(localCars), 'bayCig'],
  },
  {
    id: 'pr-local',
    title: 'Preußische Nebenbahnwagen',
    keys: prLocalKeys.filter((k) => !prVan(k) && !prCompartment(k)),
  },
  {
    id: 'bad-local',
    title: 'Badische Durchgangswagen',
    keys: Object.keys(badenCars),
  },
  {
    id: 'wue-american',
    title: 'Württembergische Vierachser',
    keys: [...Object.keys(americanCars), ...earlyKeys],
  },
  {
    id: 'wue-local',
    title: 'Württembergische Durchgangswagen',
    keys: Object.keys(swabianCars),
  },
  {
    id: 'mail',
    title: 'Bahnpostwagen',
    keys: [
      'post',
      'post4u',
      'ciwl1180',
      'pwpost',
      'pwpostl',
      'prPPost86',
      'oldPost',
    ],
  },
  {
    id: 'baggage-two-axle',
    title: 'Zweiachsige Gepäckwagen',
    keys: ['pw', 'prPwi99'],
  },
  {
    id: 'baggage-three-axle',
    title: 'Dreiachsige Gepäckwagen',
    keys: ['pw3', 'mffepw3'],
  },
  {
    id: 'baggage-four-axle',
    title: 'Vierachsige Gepäckwagen',
    keys: [
      'pw4u',
      'pw4',
      'bay06',
      'badPw06',
      'elPp04',
      'sax241a',
      'sax241b',
      'wueGep',
    ],
  },
  {
    id: 'corridor-three-axle',
    title: 'Dreiachsige Durchgangswagen',
    keys: ['sax503', 'sax122', ...prussianKeys, 'mffed3i', 'bay1270'],
  },
  {
    id: 'dining',
    title: 'Speisewagen',
    keys: ['wr4u', 'wr6u'],
  },
  {
    id: 'corridor-six-axle',
    title: 'Sechsachsige Durchgangswagen',
    keys: ['ab6u', 'wl6u'],
  },
  {
    id: 'corridor-four-axle',
    title: 'Vierachsige Durchgangswagen',
    keys: [
      'ab4u',
      'ciwl1868',
      'b4u',
      'bc4u',
      'c4u',
      'badAB07',
      'elAbb97',
      'oldABC',
      'badC07',
      'sax09',
      'sax10',
      'sax250',
      'sax1808',
      'sax64',
      'sax1047',
      'sax24',
      'sax959',
      'sax961',
    ],
  },
  {
    id: 'compartment-two-axle',
    title: 'Zweiachsige Abteilwagen',
    keys: [
      ...twoAxleCompartments,
      ...prLocalKeys.filter(prCompartment),
      'oldC',
    ],
  },
  {
    id: 'compartment-three-axle',
    title: 'Dreiachsige Abteilwagen',
    keys: ['el065', 'el069', 'el073', 'ab3', 'b3', 'bc3', 'c3', 'd3', 'mffec3'],
  },
  {
    id: 'compartment-four-axle',
    title: 'Vierachsige Abteilwagen',
    keys: fourAxleCompartments,
  },
];
export const coachFamily = (key: string) =>
  COACH_FAMILIES.find((f) => f.keys.includes(key));
