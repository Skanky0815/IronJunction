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

export const wyeSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wye';

export function turnoutStorageKey() {
  if (wyeSetup()) return 'ironjunction.assetLab.wye.v1';
  if (wireSetup()) return 'ironjunction.assetLab.wireTransmission.v1';
  return 'ironjunction.assetLab.turnoutSleepers.v1';
}

export const turnoutSleeperSetup = () =>
  typeof location !== 'undefined' &&
  ['turnout-sleepers', 'wire-transmission', 'wye'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );

export function turnoutSleeperDefaults(): LabAsset[] {
  if (wyeSetup())
    return [
      { id: 'Y01', kind: 'turnout:study-wye', x: 0, y: 0, angle: 0 },
      { id: 'REFERENZ', kind: 'interlocking', x: 12, y: -9, angle: 0 },
    ];
  if (wireSetup()) return wireDefaults();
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

export const wireSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wire-transmission';

function wireDefaults(): LabAsset[] {
  return [
    {
      id: 'WEICHE',
      kind: 'turnout:study-left',
      x: 0,
      y: 4,
      angle: 0,
      stretcherSide: 'left',
    },
    { id: 'FUEHRUNG', kind: 'turnout:wire-guide', x: -7, y: -4, angle: 0 },
    { id: 'UMLENKUNG', kind: 'turnout:wire-corner', x: -4, y: -4, angle: 0 },
    { id: 'OFFEN', kind: 'turnout:drive-open', x: -11, y: -4, angle: 0 },
    ...wireTensionerDefaults(),
    ...wireChannelDefaults(),
    { id: 'REFERENZ', kind: 'interlocking', x: 14, y: -8, angle: 0 },
  ];
}

function wireChannelDefaults(): LabAsset[] {
  return [
    { id: 'KANAL', kind: 'turnout:wire-channel', x: 2, y: -6, angle: 0 },
    { id: 'QUERUNG', kind: 'turnout:wire-underpass', x: 2, y: -11, angle: 0 },
  ];
}

function wireTensionerDefaults(): LabAsset[] {
  return [
    {
      id: 'SPANNWERK-1',
      kind: 'turnout:wire-tensioner',
      x: 0,
      y: -4,
      angle: Math.PI / 2,
    },
    {
      id: 'SPANNWERK-2',
      kind: 'turnout:wire-tensioner',
      x: 3,
      y: -3,
      angle: Math.PI / 2,
    },
  ];
}
