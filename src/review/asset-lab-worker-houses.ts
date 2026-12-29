import { WORKER_HOUSE_VARIANTS } from '../rendering/worker-house-layout';
import type { WorkerHouseVariant } from '../rendering/worker-house-layout';
import { placedWorkerHouseParts } from '../rendering/worker-house-model';
import { project, transform } from '../rendering/modular/assembly';
import { Container, Graphics, Text } from '../rendering/scene';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const workerHouseSetup = () =>
  typeof location !== 'undefined' &&
  ['worker-houses', 'worker-estate', 'kleinwalde'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export const ruralSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'kleinwalde';
export const workerEstateSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'worker-estate';
export function workerHouseZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min(
    20,
    Math.max(
      8,
      Math.min(
        (host.clientWidth - 60) / (workerEstateSetup() ? 65 : 55),
        (host.clientHeight - 40) / 45,
      ),
    ),
  );
}
export function workerHouseCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(WORKER_HOUSE_VARIANTS).map(([variant, label]) => [
      `worker-house:${variant}`,
      {
        label: `Bahnarbeiterhaus · ${label}`,
        prefix: 'BH',
        category: 'scenery',
        object: { type: 'workerHouse', variant },
      },
    ]),
  );
}
const houseAsset = (
  id: string,
  variant: string,
  x: number,
  y: number,
  angle = Math.PI / 10,
): LabAsset => ({ id, kind: `worker-house:${variant}`, x, y, angle });
function ruralDefaults(): LabAsset[] {
  return [
    houseAsset('BH01', 'farm', -8, -7, 0),
    houseAsset('BH02', 'croft', 10, -7, 0),
    houseAsset('BH03', 'pasture-sheep', 6, 8, 0),
    houseAsset('BH04', 'pasture-sheep', 8, 7, Math.PI),
    houseAsset('BH05', 'pasture-sheep', 7, 9.5, Math.PI / 3),
    { id: 'S01', kind: 'signal-box:standard', x: 0, y: 7, angle: 0 },
  ];
}
export function workerHouseDefaults(): LabAsset[] {
  if (ruralSetup()) return ruralDefaults();
  if (workerEstateSetup()) return estateDefaults();
  return [
    houseAsset('BH01', 'double', -9, -9),
    houseAsset('BH02', 'single', 13, -2, Math.PI * 1.1),
    {
      id: 'S01',
      kind: 'signal-box:standard',
      x: -8,
      y: 10,
      angle: Math.PI / 10,
    },
    houseAsset('BH03', 'shed', 9, 9),
    houseAsset('BH04', 'bed', 14, 10),
    houseAsset('BH05', 'laundry', 20, 10),
    houseAsset('BH06', 'fence', 9, 14, 0),
    houseAsset('BH07', 'gate', 13, 14, 0),
    houseAsset('BH08', 'bench', 18, 14, 0),
    houseAsset('BH09', 'pump', -2.5, 5.5, 0),
    houseAsset('BH10', 'advert', 1, 5.5, 0),
    houseAsset('BH11', 'memorial', 5.5, 5.5, 0),
  ];
}
function estateDefaults(): LabAsset[] {
  return [
    houseAsset('BH01', 'estate', -8, 0, Math.PI / 12),
    houseAsset('BH02', 'cottage', 19, 7, Math.PI / 12),
    {
      id: 'S01',
      kind: 'signal-box:standard',
      x: 16,
      y: -8,
      angle: Math.PI / 12,
    },
    houseAsset('BH03', 'grocer', -10, 17, Math.PI / 12),
    houseAsset('BH04', 'bakery', 8, 19, Math.PI / 12),
  ];
}
export function describeWorkerHouses() {
  if (!workerHouseSetup()) return;
  if (ruralSetup()) {
    document.querySelector('h1')!.textContent = 'Kleinwalde';
    document.querySelector('footer')!.textContent =
      'Bauernhaus und Dorfhaus im Maßstabsvergleich mit dem Stellwerk.';
    return;
  }
  document.querySelector('h1')!.textContent = 'Bahnarbeiterhäuser.';
  document.querySelector('footer')!.textContent = workerEstateSetup()
    ? 'Zweigeschossiges Putzhaus mit Backsteinsockel, Fensterläden, Dachgauben und rückwärtigen Nutzgärten. Kleines Backsteinhaus und Stellwerk als Material- und Maßstabsvergleich.'
    : 'Backsteinwohnhaus und Doppelhaus mit kleinen Nutzgärten. Haus, Garten, Schuppen, Zaun, Tor, Bank, Beete und Wäscheleine sind einzeln platzierbar. Stellwerk daneben als Material- und Maßstabsvergleich.';
}
export function drawWorkerHouseAnchors(view: LabView, asset: LabAsset) {
  const variant = asset.kind.slice(
    'worker-house:'.length,
  ) as WorkerHouseVariant;
  const object = new Container();
  const marks = object.addChild(new Graphics());
  object.position.set(asset.x, asset.y);
  for (const part of placedWorkerHouseParts(variant, asset.angle)) {
    for (const [name, local] of Object.entries(part.anchors ?? {})) {
      const p = project(transform(local, part.position, part.angle));
      marks.circle(p.x, p.y, 0.1).stroke({ color: 0xb38a43, width: 0.025 });
      const text = new Text({
        text: name,
        style: { fontSize: 11, fill: 0x405744 },
      });
      text.scale.set(0.025);
      text.position.set(p.x + 0.14, p.y);
      object.addChild(text);
    }
  }
  view.marks.addChild(object);
}
