import type { LabAsset } from './asset-lab-state';

export const bedSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'track-beds';

export function bedDefaults(): LabAsset[] {
  return [
    { id: 'SAND', kind: 'bed:sand', x: -5, y: -4, angle: 0 },
    { id: 'SCHOTTER', kind: 'bed:ballast', x: -5, y: 4, angle: 0 },
    { id: 'REFERENZ', kind: 'interlocking', x: 8, y: 0, angle: 0 },
  ];
}

export const sleeperSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'sleepers';

export const turnoutSleeperSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'turnout-sleepers';

export function turnoutSleeperDefaults(): LabAsset[] {
  return [
    { id: 'LINKS', kind: 'turnout:study-left', x: -3, y: -7, angle: 0 },
    { id: 'RECHTS', kind: 'turnout:study-right', x: -3, y: 3, angle: 0 },
    { id: 'REFERENZ', kind: 'interlocking', x: 15, y: 12, angle: 0 },
  ];
}

export function sleeperDefaults(): LabAsset[] {
  return [
    { id: 'EINZEL', kind: 'sleeper:single', x: -7, y: -4, angle: 0 },
    { id: 'DOPPEL', kind: 'sleeper:double', x: -3, y: -4, angle: 0 },
    { id: 'GEDREHT', kind: 'sleeper:double', x: 2, y: -4, angle: Math.PI / 2 },
    { id: 'NORMAL', kind: 'sleeper:track-single', x: -7, y: 1, angle: 0 },
    { id: 'STOSS', kind: 'sleeper:track-double', x: -7, y: 6, angle: 0 },
    { id: 'REFERENZ', kind: 'interlocking', x: 6, y: 6, angle: 0 },
  ];
}
