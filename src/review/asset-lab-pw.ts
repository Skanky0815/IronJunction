import {
  bay243Setup,
  bay243Defaults,
  bay243Catalogue,
  drawBay243,
} from './asset-lab-bay243';
import { updatePwMotion } from '../rendering/pw-motion';
import { pwPreviewMotion } from './asset-lab-pw-preview';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { omkPalette } from '../rendering/omk-paint';
import { placedLuggageCrate } from '../rendering/luggage-crate';
import type { CrateSize } from '../rendering/luggage-crate';
import { Container } from '../rendering/scene';
import { createPw } from '../rendering/pw-drawing';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export const pwKey = () =>
  bay243Setup()
    ? 'ironjunction.assetLab.bay243.v1'
    : 'ironjunction.assetLab.pw.v1';
export function pwSetup() {
  return (
    (typeof location !== 'undefined' &&
      new URLSearchParams(location.search).get('setup') === 'pw') ||
    bay243Setup()
  );
}
function pwViews() {
  return {
    model: 'Schrägansicht',
    side: 'Seite rechts',
    opposite: 'Seite links',
    front: 'Stirnseite Dienstabteil',
    rear: 'Stirnseite Gepäckabteil',
    open: 'Tür offen',
  };
}
export function pwCatalogue(): Record<string, Definition> {
  return {
    ...bay243Catalogue(),
    ...crateCatalogue(),
    ...Object.fromEntries(
      Object.entries(pwViews()).map(([variant, label]) => [
        'pw:' + variant,
        {
          label: 'Pw · Gepäckwagen · ' + label,
          prefix: 'PW',
          category: 'vehicle',
          object: { type: 'pw', variant },
          vehicle: () =>
            wagonVehicle(
              wagonClasses.find((c) => c.key === 'pw')!,
              {
                id: 'lab-pw',
                number: 'Halle 4095',
                owner: 'Grafikvorschau',
              },
            ),
        },
      ]),
    ),
  };
}
export function pwDefaults(): LabAsset[] {
  if (bay243Setup()) return bay243Defaults();
  return [
    { id: 'P1', kind: 'pw:model', x: -8, y: -10, angle: Math.PI / 9 },
    { id: 'P2', kind: 'pw:model', x: 8, y: -10, angle: (Math.PI * 10) / 9 },
    { id: 'P3', kind: 'pw:side', x: -8, y: -2, angle: 0 },
    { id: 'P4', kind: 'pw:opposite', x: 8, y: -2, angle: 0 },
    { id: 'P5', kind: 'pw:front', x: -8, y: 5, angle: 0 },
    { id: 'P6', kind: 'pw:rear', x: 0, y: 5, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 8, y: 9, angle: 0 },
    { id: 'P7', kind: 'pw:open', x: -8, y: 13, angle: Math.PI / 12 },
    ...pwComparisonAssets(),
    ...(['small', 'medium', 'large'] as const).map((size, i) => ({
      id: 'K' + i,
      kind: 'pw:crate:' + size,
      x: -2 + i * 1.7,
      y: 13,
      angle: Math.PI / 12,
    })),
  ];
}
export function pwZoom() {
  const host = document.querySelector('#viewport')!;
  if (bay243Setup())
    return Math.min(
      (host.clientWidth - 24) / 24,
      (host.clientHeight - 45) / 26,
    );
  return Math.min((host.clientWidth - 60) / 34, (host.clientHeight - 70) / 44);
}
export function drawLabPw(view: LabView, asset: LabAsset, state: LabState) {
  if (asset.kind.startsWith('bay243:')) return drawBay243(view, asset, state);
  if (restoreNature(view, asset)) {
    animatePw(view, asset, state);
    return;
  }
  if (asset.kind.includes('crate:')) {
    drawCrate(view, asset);
    return;
  }
  const car = pwLabCar(view, asset);
  car.position.set(asset.x, asset.y);
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  retainNature(view, asset, car);
  animatePw(view, asset, state);
}
export function describePw() {
  if (!pwSetup()) return;
  if (bay243Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · Pg · Pwg Bay 06 · Blatt 243.1 · Serie 1906';
    document.querySelector('footer')!.textContent =
      '8,424 m über Puffer · 5,00 m Achsstand · PG1–2 Seiten · PG3–4 Schrägansichten · PG5–6 Stirnseiten · REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Pw · Gepäckwagen · 2 Achsen · Entwurf nach deinen Referenzen';
  document.querySelector('footer')!.textContent =
    'Beide Fahrtrichtungen, beide Seiten und Stirnseiten · unten Schiebetür offen · Pw3 und G10 zum Größenvergleich · Stellwerk zum Materialvergleich · 8,50 m über Puffer · 4,70 m Achsstand.';
}

function animatePw(view: LabView, asset: LabAsset, state: LabState) {
  if (asset.kind.includes('crate:')) return;
  const car = view.hits.get(asset.id)!;
  const motion = pwPreviewMotion(asset, state);
  if (asset.id !== state.previewId && !state.previews[asset.id])
    motion.door = asset.kind === 'pw:open' ? 1 : 0;
  updatePwMotion(car.children[1] as Container, motion);
}
function crateCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    (['small', 'medium', 'large'] as const).map((size) => [
      'pw:crate:' + size,
      {
        label:
          'Gepäckkiste · ' +
          { small: 'klein', medium: 'mittel', large: 'groß' }[size],
        prefix: 'K',
        category: 'scenery',
        object: { type: 'pw', variant: 'crate:' + size },
      },
    ]),
  );
}
function drawCrate(view: LabView, asset: LabAsset) {
  const size = asset.kind.split(':').at(-1) as CrateSize;
  const parts = placedLuggageCrate(size).map((p) => ({
    ...p,
    angle: asset.angle,
  }));
  const crate = coachLayer(
    parts,
    { ...omkPalette(view.coalMaterials), ...view.platformMaterials },
    false,
  );
  crate.position.set(asset.x, asset.y);
  view.below.addChild(crate);
  view.hits.set(asset.id, crate);
  retainNature(view, asset, crate);
}

export function pwViewAngle(variant: string, angle: number) {
  return (
    {
      open: 0,
      side: 0,
      opposite: Math.PI,
      front: -Math.PI / 2,
      rear: Math.PI / 2,
    }[variant] ?? angle
  );
}

function pwLabCar(view: LabView, asset: LabAsset) {
  const variant = asset.kind.split(':').at(-1)!,
    side = variant !== 'model';
  const angle = pwViewAngle(variant, asset.angle);
  const car = new Container({ label: 'vehicle:pw:lab' });
  car.addChild(
    comparisonTrack(
      angle,
      side,
      variant === 'front' || variant === 'rear' ? 1.7 : 6.5,
    ),
    createPw(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      variant === 'open' ? 1 : 0,
      true,
    ),
  );
  return car;
}

export function pwComparisonAssets(): LabAsset[] {
  return [
    { id: 'REF-PW3', kind: 'pw3:model', x: -8, y: 20, angle: Math.PI / 9 },
    { id: 'REF-G', kind: 'g10-model:closed', x: 8, y: 20, angle: Math.PI / 9 },
  ];
}
export function pwComparisons(assets: LabAsset[]) {
  if (!pwSetup() || bay243Setup()) return assets;
  const missing = pwComparisonAssets().filter(
    (a) => !assets.some((b) => b.id === a.id),
  );
  return [...assets, ...missing.slice(0, Math.max(0, 24 - assets.length))];
}
