import { t11Profile as profile, type CabReadings } from '../shared/cab-profile';
import { point as p } from './modular/assembly';
import { box } from './platform-primitives';
import { ebony, pipe, ring } from './cab-hardware';
import { dial, dialText, type Scale } from './cab-gauges';
import { createLettering } from './lettering/lettering';
import { t11Controls as parts } from './t11-cab-layout';
import {
  tankPivots,
  tankAngles,
  brass,
  copper,
  shift,
  valveLabels,
} from './tank-cab-controls';
export { brass, copper, blue, spokes } from './tank-cab-controls';
const scales: Scale[] = [
  {
    y: -0.402,
    z: 3.302,
    r: 0.126,
    max: profile.gauges.boilerBar,
    limit: profile.boilerBar,
    divisions: 8,
    label: 'KESSEL',
    unit: 'bar',
  },
  {
    y: -0.122,
    z: 3.34,
    r: 0.13,
    max: profile.gauges.speedKmh,
    limit: profile.maxSpeed,
    divisions: 5,
    label: profile.label,
    unit: 'km/h',
  },
  {
    y: 0.126,
    z: 3.318,
    r: 0.096,
    max: profile.gauges.pipeBar,
    limit: profile.brakes.pipeBar,
    divisions: 5,
    label: 'LEITUNG',
    unit: 'bar',
  },
  {
    y: 0.38,
    z: 3.334,
    r: 0.133,
    max: profile.gauges.brakeBar,
    limit: profile.brakes.cylinderBar,
    divisions: 6,
    label: 'BREMSE',
    unit: 'bar',
  },
];
const offset = -0.308;
export function gauges() {
  return [
    box(-2.24, -0.55, 3.148, 0.5, 1.1, 0.053, ebony, 'iron'),
    ...scales.flatMap((s) => [
      ...shift(dial(s), offset),
      ...ring(offset - 2.025, s.y, s.z, s.r * 0.99, 0.006, brass, 40),
      ...pipe(
        [p(-2.225, s.y, s.z), p(-2.225, s.y, 3.12), p(-2.22, s.y, 2.89)],
        0.012,
        copper,
      ),
    ]),
  ];
}
export function labels() {
  const letters = createLettering();
  scales.forEach((s) => dialText(letters, s, offset));
  valveLabels(letters, parts);
  letters.add(
    {
      text: 'K.P.E.V.',
      size: 32,
      anchor: [0.5, 0.5],
      fill: brass,
      font: 'bold',
    },
    {
      anchor: p(-2.311, 0.011, 2.77),
      along: Math.PI / 2,
      kx: 0.00091,
      kz: 0.00091,
      bias: 0,
    },
  );
  return letters;
}

const panel = { scales, profile, parts, offset };
export const angles = (v: CabReadings) => tankAngles(v, panel);
export const pivots = () => tankPivots(panel);
