import { depotSetup, depotDefaults } from './asset-lab-depot';
import { cityStorage } from './city-comparison';
import { ptlKey, ptlSetup, ptlDefaults } from './asset-lab-ptl';
import { s36Setup, s36Defaults, s36Key } from './asset-lab-s36';
import { t18Key, t18Setup, t18Defaults } from './asset-lab-t18';
import { restoredAssets } from './asset-lab-restore';
import { townSetup, townDefaults, validTownKey } from './asset-lab-town';
import { groundDefaults } from './asset-lab-ground-defaults';
import { gmlSetup, gmlDefaults, gmlStorageKey } from './asset-lab-gml';
import { saxSsmlSetup, ssmlSetup, ssmlDefaults } from './asset-lab-ssml';
import * as flat from './asset-lab-flat-wagons';
import * as hrmz from './asset-lab-hrmz';
import { brakeCabSetup, brakeCabStorageKey } from './asset-lab-brake-cabs';
import { pw4Storage, pw4Setup, pw4Defaults } from './asset-lab-pw4';
import { saxA10Setup, ommkSetup, ommkDefaults } from './asset-lab-ommk';
import { p8Setup, p8Defaults, p8Key } from './asset-lab-p8';
import { s9Setup, s9Defaults } from './asset-lab-s9';
import { t161Setup, t161Defaults, t161StorageKey } from './asset-lab-t161';
import { g3Setup, g3Defaults } from './asset-lab-g3';
import { tenderLabKey, g10lDefaults } from './asset-lab-g10l';
import {
  workerHouseSetup,
  workerEstateSetup,
  ruralSetup,
  workerHouseDefaults,
} from './asset-lab-worker-houses';
import { expressSetup, expressDefaults, expressKey } from './asset-lab-express';
import { postKey, pwPostDefaults } from './asset-lab-pwpost';
import { ccSetup, ccStorage, ccDefaults } from './asset-lab-cc';
import { pwSetup, pwKey, pwDefaults } from './asset-lab-pw';
import { seatedPeopleSetup } from './asset-lab-seated-people';
import { stationPeopleSetup } from './asset-lab-station-people';
import { personnelDefaults, personnelKey } from './asset-lab-personnel';
import { smlSetup, smlDefaults } from './asset-lab-sml';
import { goodsKey, g81Setup, g81Defaults } from './asset-lab-g81';
import { t11Setup, t11Defaults } from './asset-lab-t11';
import { tailSignalSetup, tailSignalDefaults } from './asset-lab-tail-signals';
import { coalDefaults } from './asset-lab-coal-defaults';
import { regionalSetup, t3Setup, t3Defaults } from './asset-lab-t3';
import { pw3Setup, pw3Defaults } from './asset-lab-pw3';
import { coachCurveSetup } from './asset-lab-coach-curve';
import {
  compartmentCoachSetup,
  compartmentCoachDefaults,
} from './asset-lab-compartment-coach';
import { omkCurveSetup } from './asset-lab-omk-curve';
import { wagonDepthSetup } from './asset-lab-wagon-depth';
import { omkSetup, omkStorageKey, omkDefaults } from './asset-lab-omk';
import { g10Setup, g10Defaults, g10SideSetup } from './asset-lab-g10';
import type { StretcherSide } from '../rendering/tracks/stretcher-model';
import {
  wireSetup,
  bedSetup,
  bedDefaults,
  sleeperSetup,
  sleeperDefaults,
  turnoutSleeperSetup,
  turnoutSleeperDefaults,
} from './asset-lab-sleepers';
import { bufferStopSetup, bufferStopDefaults } from './asset-lab-buffer-stops';
import { treeStudySetup, treeStudyDefaults } from './asset-lab-tree-study';
import {
  handSwitchSetup,
  switchLanternSetup,
  switchLanternDefaults,
} from './asset-lab-switch-lanterns';
import {
  distantSignalsSetup,
  distantSignalDefaults,
} from './asset-lab-distant-signals';
import { overheadSetup, overheadDefaults } from './asset-lab-overhead-setup';
import { quarrySetup, quarryDefaults } from './asset-lab-quarry';
import { sawmillKey, sawmillSetup, sawmillDefaults } from './asset-lab-sawmill';
import { signalBoxSetup, signalBoxDefaults } from './asset-lab-signal-box';
import { junctionSetup, junctionDefaults } from './asset-lab-junctions';
import { track3dSetup, track3dDefaults } from './asset-lab-track3d';
import { crossingSetup, crossingDefaults } from './asset-lab-crossing';
import { blockPostSetup, blockPostDefaults } from './asset-lab-block-post';
import { mainSignalsSetup, mainSignalDefaults } from './asset-lab-main-signals';
import { signalsSetup, signalDefaults } from './asset-lab-ground-signals';
import { platformSetup, platformDefaults } from './asset-lab-platform';
import { boardsSetup, boardDefaults } from './asset-lab-boards';
import { bannerSetup, bannerAssets } from './asset-lab-banner';
import { terrainSetup } from './asset-lab-terrain';
import type { PreviewValue } from './asset-lab-preview-model';
import type { CraneSwingDirection } from '../rendering/water-crane-state';
import { nearestWaterAnchor } from '../shared/vehicle-service-anchors';
import {
  LAB_CATALOGUE,
  definition,
  isWaterCrane,
  labVehicle,
} from './asset-lab-catalogue';
import type { AssetKind } from './asset-lab-catalogue';
export type { AssetKind } from './asset-lab-catalogue';
export type LabAsset = {
  stretcherSide?: StretcherSide;
  signText?: string;
  id: string;
  kind: AssetKind;
  x: number;
  y: number;
  angle: number;
};
export type LabPreviewState = {
  elapsed: number | null;
  value: PreviewValue;
  swingDirection: CraneSwingDirection;
};
export type LabState = {
  previewId: string | null;
  previewValue: PreviewValue;
  previews: Record<string, LabPreviewState>;
  assets: LabAsset[];
  selected: string | null;
  zoom: number;
  panX: number;
  panY: number;
  snap: boolean;
  anchors: boolean;
  grid: boolean;
  elapsed: number | null;
  playing: boolean;
  swingDirection: CraneSwingDirection;
};
export const LABELS = Object.fromEntries(
  Object.entries(LAB_CATALOGUE).map(([k, v]) => [k, v.label]),
) as Record<AssetKind, string>;
export const coalSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'coal';
export const groundSetup = () =>
  typeof location !== 'undefined' &&
  ['ground', 'gelaende'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
const BUILDING_KEY = ccSetup()
  ? ccStorage()
  : pwSetup()
    ? pwKey()
    : smlSetup()
      ? 'ironjunction.assetLab.' +
        new URLSearchParams(location.search).get('setup') +
        '.v1'
      : compartmentCoachSetup()
        ? coachCurveSetup()
          ? 'ironjunction.assetLab.compartmentCoachCurve.v1'
          : 'ironjunction.assetLab.compartmentCoach.v1'
        : omkCurveSetup()
          ? 'ironjunction.assetLab.omkCurve20.v2'
          : wagonDepthSetup()
            ? 'ironjunction.assetLab.wagonDepth.v3'
            : omkSetup()
              ? omkStorageKey()
              : g10Setup()
                ? g10SideSetup()
                  ? 'ironjunction.assetLab.g10Side.v2'
                  : 'ironjunction.assetLab.g10.v2'
                : overheadSetup()
                  ? 'ironjunction.assetLab.quarryLoading.v3'
                  : quarrySetup()
                    ? 'ironjunction.assetLab.quarry.v1'
                    : sawmillSetup()
                      ? sawmillKey()
                      : signalBoxSetup()
                        ? 'ironjunction.assetLab.signalBox.v1'
                        : blockPostSetup()
                          ? 'ironjunction.assetLab.blockPost.v2'
                          : null;
const TRACK_KEY = wireSetup()
  ? 'ironjunction.assetLab.wireTransmission.v1'
  : bedSetup()
    ? 'ironjunction.assetLab.trackBeds.v1'
    : turnoutSleeperSetup()
      ? 'ironjunction.assetLab.turnoutSleepers.v1'
      : junctionSetup()
        ? 'ironjunction.assetLab.junctions.v4'
        : track3dSetup()
          ? 'ironjunction.assetLab.track3d.v1'
          : sleeperSetup()
            ? 'ironjunction.assetLab.sleepers.v1'
            : null;
const KEY =
  (depotSetup() ? 'ironjunction.assetLab.bw.v2' : null) ??
  (townSetup() ? 'ironjunction.assetLab.town.v1' : null) ??
  (gmlSetup() ? gmlStorageKey() : null) ??
  (saxSsmlSetup() ? 'ironjunction.assetLab.saxssml.v1' : null) ??
  (ssmlSetup() ? 'ironjunction.assetLab.ssml.v1' : null) ??
  (flat.flatWagonsSetup() ? flat.flatStorageKey() : null) ??
  (crossingSetup() ? 'ironjunction.assetLab.crossing.v1' : null) ??
  hrmz.hrmzStorageKey() ??
  pw4Storage() ??
  (saxA10Setup() ? 'ironjunction.assetLab.saxa10.v1' : null) ??
  (ommkSetup() ? 'ironjunction.assetLab.ommk.v2' : null) ??
  p8Key() ??
  (s9Setup() ? 'ironjunction.assetLab.s9.v1' : null) ??
  s36Key() ??
  ptlKey() ??
  t18Key() ??
  t161StorageKey() ??
  (g3Setup() ? 'ironjunction.assetLab.g3.v1' : null) ??
  tenderLabKey() ??
  (expressSetup() ? expressKey() : null) ??
  (ruralSetup() ? 'ironjunction.assetLab.kleinwalde.v1' : null) ??
  (workerEstateSetup() ? 'ironjunction.assetLab.workerEstate.v2' : null) ??
  (workerHouseSetup() ? 'ironjunction.assetLab.workerHouses.v2' : null) ??
  postKey() ??
  (seatedPeopleSetup() ? 'ironjunction.assetLab.seatedPeople.v1' : null) ??
  (stationPeopleSetup() ? 'ironjunction.assetLab.stationPeople.v3' : null) ??
  (brakeCabSetup() ? brakeCabStorageKey() : null) ??
  personnelKey() ??
  goodsKey() ??
  cityStorage() ??
  (t11Setup() ? 'ironjunction.assetLab.t11.v1' : null) ??
  (tailSignalSetup() ? 'ironjunction.assetLab.tailSignals.v1' : null) ??
  (regionalSetup() ? 'ironjunction.assetLab.t3-regional.v2' : null) ??
  (t3Setup() ? 'ironjunction.assetLab.t3.v3' : null) ??
  (pw3Setup() ? 'ironjunction.assetLab.pw3.v1' : null) ??
  TRACK_KEY ??
  BUILDING_KEY ??
  (bufferStopSetup()
    ? 'ironjunction.assetLab.bufferStops.v1'
    : handSwitchSetup()
      ? 'ironjunction.assetLab.handSwitches.v1'
      : treeStudySetup()
        ? 'ironjunction.assetLab.vegetation.v1'
        : switchLanternSetup()
          ? 'ironjunction.assetLab.switchLanterns.v1'
          : distantSignalsSetup()
            ? 'ironjunction.assetLab.distantSignals.v1'
            : mainSignalsSetup()
              ? 'ironjunction.assetLab.mainSignals.v1'
              : signalsSetup()
                ? 'ironjunction.assetLab.signals.v1'
                : platformSetup()
                  ? 'ironjunction.assetLab.platform.v1'
                  : boardsSetup()
                    ? 'ironjunction.assetLab.boards.v1'
                    : bannerSetup()
                      ? 'ironjunction.assetLab.banner.v1'
                      : terrainSetup()
                        ? 'ironjunction.assetLab.terrain.v2'
                        : groundSetup()
                          ? 'ironjunction.assetLab.ground.v1'
                          : coalSetup()
                            ? 'ironjunction.assetLab.coal.v3'
                            : 'ironjunction.assetLab.v1');
export function defaults(): LabAsset[] {
  if (townSetup()) return townDefaults();
  if (gmlSetup()) return gmlDefaults();
  if (ssmlSetup()) return ssmlDefaults();
  if (flat.flatWagonsSetup()) return flat.flatWagonsDefaults();
  if (hrmz.hrmzCabSetup()) return hrmz.hrmzCabDefaults();
  if (hrmz.hrmzSetup()) return hrmz.hrmzDefaults();
  if (pw4Setup()) return pw4Defaults();
  if (ommkSetup()) return ommkDefaults();
  const loco = locomotiveDefaults();
  if (loco) return loco;
  if (workerHouseSetup()) return workerHouseDefaults();
  if (expressSetup()) return expressDefaults();
  if (postKey()) return pwPostDefaults();
  if (ccSetup()) return ccDefaults();
  if (pwSetup()) return pwDefaults();
  if (personnelKey()) return personnelDefaults();
  if (smlSetup()) return smlDefaults();
  if (g81Setup()) return g81Defaults();
  if (t11Setup()) return t11Defaults();
  if (tailSignalSetup()) return tailSignalDefaults();
  if (t3Setup()) return t3Defaults();
  if (pw3Setup()) return pw3Defaults();
  if (compartmentCoachSetup()) return compartmentCoachDefaults();
  return omkSetup() ? omkDefaults() : trackDefaults();
}
function trackDefaults(): LabAsset[] {
  if (g10Setup()) return g10Defaults();
  if (bedSetup()) return bedDefaults();
  if (turnoutSleeperSetup()) return turnoutSleeperDefaults();
  return studyDefaults() ?? sceneryDefaults();
}
function sceneryDefaults(): LabAsset[] {
  if (crossingSetup()) return crossingDefaults();
  if (sleeperSetup()) return sleeperDefaults();
  if (bufferStopSetup()) return bufferStopDefaults();
  if (overheadSetup()) return overheadDefaults();
  if (quarrySetup()) return quarryDefaults();
  if (sawmillSetup()) return sawmillDefaults();
  if (signalBoxSetup()) return signalBoxDefaults();
  if (depotSetup()) return depotDefaults();
  if (blockPostSetup()) return blockPostDefaults();
  if (treeStudySetup()) return treeStudyDefaults();
  if (switchLanternSetup()) return switchLanternDefaults();
  if (distantSignalsSetup()) return distantSignalDefaults();
  if (mainSignalsSetup()) return mainSignalDefaults();
  if (signalsSetup()) return signalDefaults();
  if (platformSetup()) return platformDefaults();
  if (boardsSetup()) return boardDefaults();
  if (bannerSetup()) return bannerAssets();
  return groundSetup()
    ? groundDefaults()
    : coalSetup()
      ? coalDefaults()
      : initialAssets();
}
function studyDefaults(): LabAsset[] | null {
  if (junctionSetup()) return junctionDefaults();
  return track3dSetup() ? track3dDefaults() : null;
}
function initialAssets(): LabAsset[] {
  return [
    { id: 'K01', kind: 'crane', x: 0, y: -3.8, angle: 0 },
    { id: 'T01', kind: 't3', x: 0, y: 0, angle: 0 },
    { id: 'G01', kind: 'g10', x: -10, y: 0, angle: 0 },
  ];
}
function valid(value: unknown): value is LabAsset {
  if (!value || typeof value !== 'object') return false;
  const a = value as Record<string, unknown>;
  return (
    (a.stretcherSide === undefined ||
      a.stretcherSide === 'left' ||
      a.stretcherSide === 'right') &&
    (a.signText === undefined ||
      (typeof a.signText === 'string' && a.signText.length <= 48)) &&
    typeof a.id === 'string' &&
    /^[A-Z0-9-]{1,16}$/.test(a.id) &&
    (Object.hasOwn(LAB_CATALOGUE, String(a.kind)) ||
      validTownKey(String(a.kind))) &&
    ['x', 'y', 'angle'].every(
      (k) => typeof a[k] === 'number' && Number.isFinite(a[k]),
    ) &&
    Math.abs(Number(a.x)) <= 80 &&
    Math.abs(Number(a.y)) <= (townSetup() ? 80 : expressSetup() ? 40 : 20) &&
    Math.abs(Number(a.angle)) <= Math.PI * 2
  );
}
export function loadAssets() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (
      Array.isArray(data) &&
      data.length <= 24 &&
      data.every(valid) &&
      new Set(data.map((a) => a.id)).size === data.length
    )
      return restoredAssets(data, LABELS);
  } catch {
    return defaults();
  }
  return defaults();
}
export function saveAssets(state: LabState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state.assets));
  } catch {
    return;
  }
}
export function nextAsset(state: LabState, kind: AssetKind): LabAsset {
  const prefix = definition(kind).prefix;
  let i = 1;
  while (
    state.assets.some((a) => a.id === `${prefix}${String(i).padStart(2, '0')}`)
  )
    i++;
  const id = `${prefix}${String(i).padStart(2, '0')}`;
  return {
    id,
    kind,
    x: Math.max(-80, Math.min(80, Math.round(-state.panX / state.zoom))),
    y: kind.startsWith('platform:')
      ? -4
      : kind === 'coal'
        ? -4.2
        : isWaterCrane(kind)
          ? -3.8
          : 0,
    angle: 0,
  };
}
export function localTarget(crane: LabAsset, vehicle: LabAsset) {
  const model = labVehicle(vehicle.kind).model;
  const anchor = nearestWaterAnchor(model, vehicle, crane);
  return anchor
    ? {
        x: anchor.position.x - crane.x,
        y: anchor.position.y - crane.y,
        z: anchor.position.z,
      }
    : null;
}
function locomotiveDefaults() {
  if (p8Setup()) return p8Defaults();
  if (s9Setup()) return s9Defaults();
  if (s36Setup()) return s36Defaults();
  if (ptlSetup()) return ptlDefaults();
  if (t18Setup()) return t18Defaults();
  if (t161Setup()) return t161Defaults();
  if (g3Setup()) return g3Defaults();
  return tenderLabKey() ? g10lDefaults() : null;
}
