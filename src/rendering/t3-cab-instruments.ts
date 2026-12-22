import {
  t3Profile as profile,
  cylinderBar,
  type CabReadings,
} from '../shared/cab-profile';
import { brakeLabels } from './t3-cab-trim';
import { createLettering } from './lettering/lettering';
import { dial, dialText, needleAngle } from './cab-gauges';
export { needleAngle, needle } from './cab-gauges';
export const instrumentFaces = () => scales.flatMap(dial);
import { T3 } from './t3-spec';

export type Readings = CabReadings;
export const scales = [
  {
    y: -0.184,
    z: 2.942,
    r: 0.122,
    max: profile.gauges.boilerBar,
    divisions: 8,
    label: 'KESSEL',
    unit: 'bar',
    limit: profile.boilerBar,
  },
  {
    y: 0.184,
    z: 2.942,
    r: 0.122,
    max: profile.gauges.brakeBar,
    divisions: 6,
    label: 'BREMSE',
    unit: 'bar',
    limit: profile.brakes.cylinderBar,
  },
  {
    y: 0,
    z: 2.625,
    r: 0.094,
    max: profile.gauges.speedKmh,
    divisions: 5,
    label: profile.label,
    unit: 'km/h',
    limit: profile.maxSpeed,
  },
];
export function instrumentLettering() {
  const letters = createLettering();
  scales.forEach((scale) => dialText(letters, scale, T3.center));
  brakeLabels(letters);
  return letters;
}
export function instrumentAngles(v: Readings) {
  return [v.boilerBar, cylinderBar(v), v.speed * 3.6].map((value, i) =>
    needleAngle(value / scales[i].max),
  );
}
