import { openBrakemanMount } from './brake-cab-interior';
import { mountedBrakeman } from './brake-cab-personnel';
import { placedOmkParts } from './omk-model';

export function omkBrakemanParts(toward: 1 | -1 = 1) {
  const body = placedOmkParts('platform');
  return mountedBrakeman(openBrakemanMount(body)!, toward, 0, true);
}

export function brakemanStudyParts() {
  return [...placedOmkParts('platform'), ...omkBrakemanParts()];
}
