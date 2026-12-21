import { t3Profile } from '../shared/cab-profile';
import { cabModel } from './cab-model';
import { t3Layout } from './t3-cab-layout';
import { backheadDetails } from './t3-backhead';
import { interiorTrim } from './t3-cab-trim';
import { cabFittings } from './t3-cab-fittings';
import { instrumentFaces, instrumentLettering } from './t3-cab-instruments';
import { cabAngles, cabPivots } from './t3-cab-levers';

export const createDriverCab = cabModel({
  id: t3Profile.id,
  center: t3Layout.center,
  fixed: () => [
    ...interiorTrim(),
    ...cabFittings(),
    ...backheadDetails(),
    ...instrumentFaces(),
  ],
  lettering: instrumentLettering,
  pivots: cabPivots,
  angles: cabAngles,
});
