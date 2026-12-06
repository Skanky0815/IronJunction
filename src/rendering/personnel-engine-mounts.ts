import { p8Anchors } from './p8-anchors';
import { p8DisplayOffset } from './p8-model';
import type { Vehicle } from '../shared/types';
import { point } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { g81Anchors } from './g81-anchors';
import { g81DisplayOffset } from './g81-model';
import { t3AttachmentAnchors } from './t3-attachment-anchors';
import { t11Anchors } from './t11-anchors';
export function locomotivePersonnel(
  v: Pick<Vehicle, 'model'>,
  component = false,
) {
  const anchors = engineAnchors(v.model);
  if (!anchors) return [];
  const driver = anchors['crew:driver'],
    fireman = anchors['crew:fireman'];
  const pose = personnelPose('driver'),
    rest = anchors['crew:driver-rest'];
  pose.elbows[1].z = rest.z - driver.z;
  pose.hands[1] = point(
    rest.x - driver.x,
    rest.y - driver.y,
    rest.z - driver.z,
  );
  const offset = component
    ? v.model === 'Preußische P 8'
      ? p8DisplayOffset('engine')
      : g81DisplayOffset('engine')
    : 0;
  return [
    ...placedPersonnel('driver', { ...driver, x: driver.x + offset }, 0, pose),
    ...placedPersonnel('fireman', { ...fireman, x: fireman.x + offset }),
  ];
}
function engineAnchors(model: string) {
  if (model === 'Preußische P 8') return p8Anchors('engine');
  if (model === 'Preußische T 3') return t3AttachmentAnchors();
  if (model === 'Preußische T 11') return t11Anchors();
  if (model !== 'Preußische G 8.1') return null;
  const a = g81Anchors('engine');
  return {
    'crew:driver': a['crew:right'],
    'crew:fireman': a['crew:left'],
    'crew:driver-rest': point(a['crew:right'].x + 0.45, 1.31, 2.51),
  };
}
