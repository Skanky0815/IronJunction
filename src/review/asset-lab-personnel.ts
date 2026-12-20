import {
  reviewSetup,
  reviewLabels,
  reviewDefaults,
  reviewParts,
  describeReview,
} from './asset-lab-shunter-review';
import {
  workshopLabels,
  workshopSetup,
  workshopDefaults,
} from './asset-lab-workshop';
import {
  brakeCabSetup,
  brakeCabDetail,
  brakeCabComparison,
  brakeShelterSetup,
  brakeCabLabels,
  brakeCabDefaults,
  describeBrakeCabs,
} from './asset-lab-brake-cabs';
import {
  seatedPeopleSetup,
  seatedPeopleDefaults,
  seatedPeopleLabels,
  describeSeatedPeople,
} from './asset-lab-seated-people';
import { createStationBuilding } from '../rendering/station-drawing';
import { point, transform } from '../rendering/modular/assembly';
import {
  stationPeopleSetup,
  stationPeopleLabels,
  stationPeopleDefaults,
  describeStationPeople,
} from './asset-lab-station-people';
import { stationPersonKind } from '../rendering/station-people-spec';
import type { PlacedPart } from '../rendering/modular/assembly';
import { Container } from '../rendering/scene';
import { ModelLayer } from '../rendering/model-layer';
import {
  personnelStudyParts,
  personnelReferencePlinth,
} from '../rendering/personnel-scenes';
import { orderCoachFaces } from '../rendering/compartment-coach-paint';
import { assemblyFaces } from '../rendering/modular/mesh';
import { paintAssemblyFaces } from '../rendering/modular/drawing';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import {
  describeLocoCrew,
  locoCrewDefaults,
  locoCrewLabels,
  locoCrewSetup,
} from './asset-lab-loco-crew';
import type { LabView } from './asset-lab-drawing';
const rearTender = () =>
  new URLSearchParams(location.search).get('stand') === 'tender';
const tenderSetup = () =>
  new URLSearchParams(location.search).get('setup') === 'schlepptender';
const tankSetup = () =>
  new URLSearchParams(location.search).get('setup') === 'tenderloks';
const shunterSetup = () =>
  new URLSearchParams(location.search).get('setup') === 'rangierer';
export const personnelKey = () =>
  locoCrewSetup() ? 'ironjunction.assetLab.loco-crew.v1' : basePersonnelKey();
const basePersonnelKey = () =>
  !personnelSetup()
    ? null
    : reviewSetup()
      ? 'ironjunction.assetLab.wagenpruefung.v1'
      : tenderSetup()
        ? rearTender()
          ? 'ironjunction.assetLab.tender.v1'
          : 'ironjunction.assetLab.schlepptender.v1'
        : tankSetup()
          ? 'ironjunction.assetLab.tenderloks.v1'
          : shunterSetup()
            ? 'ironjunction.assetLab.rangierer.v4'
            : workshopSetup()
              ? 'ironjunction.assetLab.wartung.v2'
              : 'ironjunction.assetLab.personnel.v2';
export const personnelSetup = () =>
  typeof location !== 'undefined' &&
  [
    'wartung',
    'personnel',
    'rangierer',
    'tenderloks',
    'schlepptender',
    'wagenpruefung',
    'brakeman',
    'brake-cabs',
    'station-people',
    'seated-people',
    'loco-crew',
  ].includes(new URLSearchParams(location.search).get('setup') ?? '');
export const personnelZoom = () =>
  Math.min(
    stationPeopleSetup()
      ? 18
      : workshopSetup()
        ? (document.querySelector('#viewport')!.clientWidth - 50) / 52
        : Infinity,
    (document.querySelector('#viewport')!.clientWidth - 60) /
      (reviewSetup()
        ? 36
        : tenderSetup()
          ? 47
          : brakeShelterSetup()
            ? 36
            : brakeCabComparison()
              ? 38
              : brakeCabSetup() && !brakeCabDetail()
                ? 52
                : locoCrewSetup()
                  ? 148
                  : 30),
    (document.querySelector('#viewport')!.clientHeight - 55) /
      (workshopSetup() || (brakeCabSetup() && !brakeCabDetail()) ? 35 : 21),
  );
export function personnelCatalogue(): Record<string, Definition> {
  const variants = personnelVariants();
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      `personnel:${variant}`,
      {
        label:
          ['sandstation', 'slagpit', 'stage'].includes(variant) ||
          variant.startsWith('wartung-')
            ? label
            : `Personal · ${label}`,
        prefix: 'P',
        category: ['sandstation', 'slagpit', 'stage'].includes(variant)
          ? 'crane'
          : 'scenery',
        object: { type: 'personnel', variant },
      },
    ]),
  );
}
export function personnelDefaults(): LabAsset[] {
  if (reviewSetup()) return reviewDefaults();
  if (tenderSetup()) return tenderDefaults();
  if (tankSetup()) return tankDefaults();
  if (shunterSetup())
    return [
      { id: 'T01', kind: 'personnel:wagon-sml', x: -5, y: -7, angle: Math.PI },
      { id: 'T02', kind: 'personnel:wagon-g10-access', x: -3, y: 1, angle: 0 },
      { id: 'T03', kind: 'personnel:wagon-omk-access', x: -3, y: 8, angle: 0 },
      { id: 'T05', kind: 'nm:model', x: -15, y: 1, angle: Math.PI },
      { id: 'T04', kind: 'personnel:t3-shunter', x: 10, y: 8, angle: 0 },
      { id: 'S01', kind: 'interlocking', x: 10, y: -3, angle: 0 },
    ];
  if (workshopSetup()) return workshopDefaults();
  if (brakeCabSetup()) return brakeCabDefaults();
  if (new URLSearchParams(location.search).get('setup') === 'brakeman')
    return [
      { id: 'B01', kind: 'personnel:brakeman-omk', x: -3, y: 1, angle: 0.3 },
      { id: 'S01', kind: 'interlocking', x: 7, y: 0, angle: 0 },
    ];
  if (seatedPeopleSetup()) return seatedPeopleDefaults();
  if (stationPeopleSetup()) return stationPeopleDefaults();
  if (locoCrewSetup()) return locoCrewDefaults();
  return crewDefaults();
}
function crewDefaults(): LabAsset[] {
  return [
    { id: 'A01', kind: 'personnel:shunter', x: -7, y: -7, angle: 0.45 },
    { id: 'B01', kind: 'personnel:driver', x: -3, y: -7, angle: 0.45 },
    { id: 'C01', kind: 'personnel:fireman', x: 1, y: -7, angle: 0.45 },
    {
      id: 'A02',
      kind: 'personnel:shunter',
      x: 5,
      y: -7,
      angle: Math.PI + 0.45,
    },
    { id: 'D01', kind: 'personnel:wagon', x: -6, y: 1, angle: 0.22 },
    { id: 'F01', kind: 'personnel:cab-cutaway', x: 6, y: 0, angle: 0.32 },
    {
      id: 'F02',
      kind: 'personnel:cab-cutaway-reverse',
      x: 13,
      y: 0,
      angle: 0.32,
    },
    { id: 'E01', kind: 'personnel:cab', x: -1, y: 6, angle: 0.18 },
    { id: 'S01', kind: 'interlocking', x: 11, y: -9, angle: 0 },
  ];
}
export function drawLabPersonnel(view: LabView, asset: LabAsset) {
  if (restoreNature(view, asset)) return;
  const variant = asset.kind.split(':')[1],
    single =
      ['shunter', 'driver', 'fireman'].includes(variant) ||
      stationPersonKind(variant) !== null;
  const parts = variant.startsWith('review-')
    ? reviewParts(variant, asset.angle)
    : personnelStudyParts(variant, asset.angle);
  const object = new Container({ label: `personnel:${variant}:draft` });
  const station = stationBackdrop(view, variant, asset.angle);
  if (station && Math.cos(asset.angle) >= 0) object.addChild(station);
  const track = personnelTrack(variant, asset.angle);
  if (single) parts.unshift(personnelReferencePlinth());
  else if (track) object.addChild(track);
  const drawing = new ModelLayer();
  paintAssemblyFaces(drawing, personnelFaces(parts, variant), {
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  object.addChild(drawing);
  if (station && Math.cos(asset.angle) < 0) object.addChild(station);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  object.position.set(asset.x, asset.y);
  view.below.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
}
function describeTankEngines() {
  document.querySelector('.toolbar > span')!.textContent =
    'Tenderloks · Führerhausaufstiege';
  document.querySelector('footer')!.textContent =
    'L01 · T 3 · L02 · T 11 · L03 · T 16.1 · S01 · Stellwerk zum Größenvergleich';
}
export function describePersonnel() {
  if (!personnelSetup()) return;
  if (reviewSetup()) return describeReview();
  if (tenderSetup()) return describeTender();
  if (tankSetup()) return describeTankEngines();
  if (shunterSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Rangierer · Mitfahrhaltungen';
    document.querySelector('footer')!.textContent =
      'T01 · Stirntritt am Sml · T02 · Treppe am G10 · T03 · Bühne am Omk · T04 · T3 · T05 · Kühlwagen · S01 · Stellwerk zum Größenvergleich';
    return;
  }
  if (workshopSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bw · Wartung und Besandung';
    document.querySelector('footer')!.textContent =
      'Lok auswählen und mit „Abspielen“ die Reinigung starten. W01–W08 · S 1 auf W08. R01 Gestell und Lore · G01 Schlackengrube · B01 Besandungsanlage · S01 Stellwerk als Maßstabsreferenz.';
    return;
  }
  if (brakeCabSetup()) return describeBrakeCabs();
  if (new URLSearchParams(location.search).get('setup') === 'brakeman')
    return describeBrakeman();
  if (seatedPeopleSetup()) return describeSeatedPeople();
  if (stationPeopleSetup()) return describeStationPeople();
  if (locoCrewSetup()) return describeLocoCrew();
  document.querySelector('.toolbar > span')!.textContent =
    'Personal · Rangierer, Lokführer und Heizer · Baukastenentwurf';
  document.querySelector('footer')!.textContent =
    'A01/A02 Rangierer · B01 Lokführer · C01 Heizer · D01 am G10-Tritt · E01 komplette G8.1 · F01 Führerstand ohne Dach und vordere Seitenwand zur Einsicht · F02 dasselbe bei Rückwärtsfahrt, Lokführer zum Tender gedreht · S01 Stellwerk als Maßstabsreferenz. Alle Figuren in echten Metern, etwa 1,75 m hoch. Zum Prüfen auswählen, drehen und zoomen. Die Katalogsuche bietet auch den Rangierer auf der G10-Treppe und der Omk-Bühne.';
}

function personnelFaces(parts: PlacedPart[], variant: string) {
  const faces = assemblyFaces(parts);
  const floor = variant.startsWith('t161-open')
    ? 1.595
    : variant.startsWith('cab-cutaway')
      ? 1.23
      : null;
  const planes =
    floor !== null
      ? faces.filter(
          (f) =>
            f.normal.z > 0.99 &&
            f.points.every((p) => Math.abs(p.z - floor) < 1e-7),
        )
      : [];
  return orderCoachFaces(faces, planes);
}

function personnelTrack(variant: string, angle: number) {
  if (
    variant.startsWith('cab-cutaway') ||
    ['shunter', 'driver', 'fireman'].includes(variant) ||
    stationPersonKind(variant) !== null ||
    (variant.startsWith('seated-') && !variant.startsWith('seated-coach'))
  )
    return null;
  const track = comparisonTrack(
    angle,
    false,
    variant === 'wagon' || (shunterSetup() && variant !== 'wagon-sml')
      ? 5.5
      : 11,
  );
  if (variant.startsWith('station-'))
    track.position.set(-Math.sin(angle) * 3.65, Math.cos(angle) * 3.65);
  return track;
}

function stationBackdrop(view: LabView, variant: string, angle: number) {
  if (!variant.startsWith('station-')) return null;
  return createStationBuilding(
    'hall',
    { ...view.coalMaterials, ...view.platformMaterials },
    angle,
    transform(point(0, -6), point(), angle),
  );
}

function describeBrakeman() {
  document.querySelector('.toolbar > span')!.textContent =
    'Bremser · offene Omk-Bühne · Baukastenentwurf';
  document.querySelector('footer')!.textContent =
    'B01 Bremser am Handrad der offenen Omk-Bühne · S01 Stellwerk als Maßstabsreferenz. Figur und Bühnenanker werden im Übergabezug unverändert verwendet. Zum Prüfen den Wagen drehen und zoomen; der Bremser steht auf der vorhandenen Bühne, nicht auf der Ladung.';
}

function personnelVariants(): Record<string, string> {
  return {
    ...(typeof location !== 'undefined' && reviewSetup() ? reviewLabels : {}),
    ...brakeCabLabels,
    ...stationPeopleLabels,
    ...seatedPeopleLabels,
    ...workshopLabels,
    ...locoCrewLabels,
    shunter: 'A · Rangierer',
    'shunter-walk': 'A · Rangierer gehend',
    'shunter-couple': 'A · Rangierer gebückt und kuppelnd',
    driver: 'B · Lokführer',
    fireman: 'C · Heizer',
    wagon: 'D · Rangierer am G10',
    'wagon-g10-access': 'D · Rangierer auf der G10-Treppe',
    'wagon-omk-access': 'D · Rangierer auf der Omk-Bühne',
    'wagon-omk': 'D · Rangierer am Omk',
    'brakeman-omk': 'D · Bremser auf offener Omk-Bühne',
    'wagon-sml': 'D · Rangierer am Sml',
    'wagon-coach': 'D · Rangierer am Abteilwagen',
    'wagon-pw3': 'D · Rangierer am Pw3',
    ...engineVariants(),
  };
}
function engineVariants() {
  return {
    's1-shunter-rear': 'S 1 · Tendertritt',
    's1-shunter': 'S 1 mit Rangierer',
    'g10l-shunter-rear': 'G 10 · Tendertritt',
    'g10l-shunter': 'G 10 mit Rangierer',
    'g10l-open': 'G 10 · Einblick',
    'g10l-open-reverse': 'G 10 · Rückwärtsfahrt',
    'g3-shunter-rear': 'G 3 · Tendertritt',
    'g81-shunter-rear': 'G 8.1 · Tendertritt',
    'p8-shunter-rear': 'P 8 · Tendertritt',
    's9-shunter-rear': 'S 9 · Tendertritt',
    'g3-shunter': 'G 3 mit Rangierer',
    'g81-shunter': 'G 8.1 mit Rangierer',
    'p8-shunter': 'P 8 mit Rangierer',
    's9-shunter': 'S 9 mit Rangierer',
    't11-shunter': 'E · T11 mit Rangierer',
    't161-shunter': 'E · T 16.1 mit Rangierer',
    't3-shunter': 'E · T3 mit Rangierer',
    t3: 'E · T3 mit Personal',
    t161: 'E · T 16.1 mit Personal',
    't161-open': 'F · T 16.1 · Einblick',
    't161-open-reverse': 'F · T 16.1 · Rückwärtsfahrt',
    t11: 'E · T11 mit Personal',
    cab: 'E · G8.1 mit Personal',
    'cab-cutaway': 'F · Führerstand · Einblick',
    'cab-cutaway-reverse': 'F · Führerstand · Einblick bei Rückwärtsfahrt',
  };
}

function tenderDefaults(): LabAsset[] {
  return [
    ...['g3', 'g81', 'p8', 's9', 's1'].map((k, i) => ({
      id: 'L0' + (i + 1),
      kind: 'personnel:' + k + (rearTender() ? '-shunter-rear' : '-shunter'),
      x: i % 2 ? 11 : -11,
      y: -7 + Math.floor(i / 2) * 7,
      angle: 0,
    })),
    { id: 'S01', kind: 'interlocking', x: 11, y: 9, angle: 0 },
  ];
}

function describeTender() {
  const link = document.createElement('a');
  link.href = '?setup=schlepptender' + (rearTender() ? '' : '&stand=tender');
  link.textContent = rearTender()
    ? 'Zur Führerhausleiter'
    : 'Zum hinteren Tendertritt';
  document
    .querySelector('.toolbar > span')!
    .replaceChildren('Fritz · Schlepptenderloks · ', link);
  document.querySelector('footer')!.textContent =
    'L01 G 3 · L02 G 8.1 · L03 P 8 · L04 S 9 · L05 S 1 · S01 Stellwerk. Lok auswählen und drehen, um die Gegenseite zu prüfen.';
}

function tankDefaults(): LabAsset[] {
  return [
    { id: 'L01', kind: 'personnel:t3-shunter', x: -5, y: -7, angle: 0 },
    { id: 'L02', kind: 'personnel:t11-shunter', x: -5, y: 1, angle: 0 },
    { id: 'L03', kind: 'personnel:t161-shunter', x: -5, y: 8, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 10, y: 0, angle: 0 },
  ];
}
