export const COACH_FAMILIES = [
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
