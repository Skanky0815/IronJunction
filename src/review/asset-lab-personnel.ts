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
import { Container, Graphics } from 'pixi.js';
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
import type { LabView } from './asset-lab-drawing';
export const personnelSetup = () =>
  typeof location !== 'undefined' &&
  ['personnel', 'station-people', 'seated-people'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export const personnelZoom = () =>
  Math.min(
    stationPeopleSetup() ? 18 : Infinity,
    (document.querySelector('#viewport')!.clientWidth - 60) / 30,
    (document.querySelector('#viewport')!.clientHeight - 55) / 21,
  );
export function personnelCatalogue(): Record<string, Definition> {
  const variants = {
    ...stationPeopleLabels,
    ...seatedPeopleLabels,
    shunter: 'A · Rangierer',
    driver: 'B · Lokführer',
    fireman: 'C · Heizer',
    wagon: 'D · Rangierer am G10',
    'wagon-omk': 'D · Rangierer am Omk',
    'wagon-sml': 'D · Rangierer am Sml',
    'wagon-coach': 'D · Rangierer am Abteilwagen',
    'wagon-pw3': 'D · Rangierer am Pw3',
    t3: 'E · T3 mit Personal',
    t11: 'E · T11 mit Personal',
    cab: 'E · G8.1 mit Personal',
    'cab-cutaway': 'F · Führerstand · Einblick',
  };
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      `personnel:${variant}`,
      {
        label: `Personal · ${label}`,
        prefix: 'P',
        category: 'scenery',
        object: { type: 'personnel', variant },
      },
    ]),
  );
}
export function personnelDefaults(): LabAsset[] {
  if (seatedPeopleSetup()) return seatedPeopleDefaults();
  if (stationPeopleSetup()) return stationPeopleDefaults();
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
  const parts = personnelStudyParts(variant, asset.angle);
  const object = new Container({ label: `personnel:${variant}:draft` });
  const station = stationBackdrop(view, variant, asset.angle);
  if (station && Math.cos(asset.angle) >= 0) object.addChild(station);
  const track = personnelTrack(variant, asset.angle);
  if (single) parts.unshift(personnelReferencePlinth());
  else if (track) object.addChild(track);
  const drawing = new Graphics();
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
export function describePersonnel() {
  if (!personnelSetup()) return;
  if (seatedPeopleSetup()) return describeSeatedPeople();
  if (stationPeopleSetup()) return describeStationPeople();
  document.querySelector('.toolbar > span')!.textContent =
    'Personal · Rangierer, Lokführer und Heizer · Baukastenentwurf';
  document.querySelector('footer')!.textContent =
    'A01/A02 Rangierer · B01 Lokführer · C01 Heizer · D01 am G10-Tritt · E01 komplette G8.1 · F01 Führerstand ohne Dach und vordere Seitenwand zur Einsicht · S01 Stellwerk als Maßstabsreferenz. Alle Figuren in echten Metern, etwa 1,75 m hoch. Zum Prüfen auswählen, drehen und zoomen. Lok und Wagen bleiben unverändert; Griffstange am Wagen ist ein Entwurfsteil dieser Aufstellprobe. Die Katalogsuche bietet außerdem Omk, Sml, Abteilwagen, Pw3, T3 und T11 mit Personal. Im Spiel erscheint der Rangierer nur auf dem führenden Wagen einer bewegten, geschobenen Rangierfahrt. Lokale Spielprobe über die Links oben; noch nicht veröffentlicht.';
}

function personnelFaces(parts: PlacedPart[], variant: string) {
  const faces = assemblyFaces(parts);
  const planes =
    variant === 'cab-cutaway'
      ? faces.filter(
          (f) =>
            f.normal.z > 0.99 &&
            f.points.every((p) => Math.abs(p.z - 1.23) < 1e-7),
        )
      : [];
  return orderCoachFaces(faces, planes);
}

function personnelTrack(variant: string, angle: number) {
  if (
    ['cab-cutaway', 'shunter', 'driver', 'fireman'].includes(variant) ||
    stationPersonKind(variant) !== null ||
    (variant.startsWith('seated-') && !variant.startsWith('seated-coach'))
  )
    return null;
  const track = comparisonTrack(angle, false, variant === 'wagon' ? 5.5 : 11);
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
