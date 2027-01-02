import { schwerinVehicle } from './schwerin';
import { updatePw3Motion } from '../rendering/pw3-animation';
import { pw3PreviewMotion } from './asset-lab-pw3-preview';
import { Container } from '../rendering/scene';
import { createPw3 } from '../rendering/pw3-drawing';
import { PW3 } from '../rendering/pw3-spec';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const pw3Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pw3';
export function pw3Zoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min((host.clientWidth - 40) / 38, (host.clientHeight - 40) / 28);
}
export function pw3Catalogue(): Record<string, Definition> {
  return {
    ...Object.fromEntries(
      ['model', 'side'].map((variant) => [
        `pw3:${variant}`,
        {
          label: `Pw3 · Formstudie · ${variant === 'side' ? 'Seitenansicht' : 'Kartenansicht'}`,
          prefix: 'PW',
          category: 'vehicle',
          object: { type: 'pw3', variant },
          vehicle: pw3Prototype,
        },
      ]),
    ),
    'pw3:mffepw3-side': {
      label: 'M.F.F.E. · P 860 · Seite',
      prefix: 'PW',
      category: 'vehicle',
      object: { type: 'pw3', variant: 'mffepw3-side' },
      vehicle: () => schwerinVehicle('mffepw3'),
    },
  };
}
function pw3Prototype() {
  const c = wagonClasses.find((c) => c.key === 'pw3')!;
  return {
    ...wagonVehicle(c, {
      id: 'lab-pw3',
      number: 'Pw3 · Formstudie',
      owner: 'Grafikvorschau',
    }),
    length: PW3.length,
  };
}
export function pw3Defaults(): LabAsset[] {
  return [
    { id: 'A01', kind: 'pw3:model', x: -9, y: -7, angle: Math.PI / 9 },
    { id: 'A02', kind: 'pw3:side', x: 9, y: -7, angle: 0 },
    { id: 'B01', kind: 'pw3:model', x: -9, y: 1, angle: (Math.PI * 10) / 9 },
    { id: 'B02', kind: 'pw3:side', x: 9, y: 1, angle: Math.PI },
    { id: 'C01', kind: 'coach-model:c3', x: -9, y: 10, angle: Math.PI / 9 },
    { id: 'S01', kind: 'interlocking', x: 10, y: 10, angle: 0 },
  ];
}
export function drawLabPw3(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) {
    updatePw3Motion(
      view.hits.get(asset.id)!.children[1] as Container,
      pw3PreviewMotion(asset, state),
    );
    return;
  }
  const side = asset.kind === 'pw3:side' || asset.kind === 'pw3:mffepw3-side';
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  const car = new Container();
  car.addChild(
    comparisonTrack(angle, side, 7.3),
    createPw3(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      asset.kind.includes('mffepw3') ? 'P 860' : undefined,
    ),
  );
  car.position.set(asset.x, asset.y);
  car.label = 'vehicle:pw3:lab-draft';
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  retainNature(view, asset, car);
  updatePw3Motion(car.children[1] as Container, pw3PreviewMotion(asset, state));
}
export function describePw3() {
  if (!pw3Setup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Pw3 · Gepäckwagen · 3 Achsen · Formstudie nach Modellfotos';
  document.querySelector('footer')!.textContent =
    'A01 / B01 Kartenansicht in beiden Richtungen · A02 / B02 Seitenansicht · C01 Abteilwagen zum Vergleich · S01 Stellwerk als Materialreferenz. 13,2 m Arbeitsmaß aus dem TT-Modellmaß abgeleitet, keine vermessene Musterzeichnung. Gemeinsames Modell für Spiel, Katalog und Lab.';
}
