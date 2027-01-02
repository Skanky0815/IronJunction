import {
  coachCurveSetup,
  coachCurveDefaults,
  coachCurveTrack,
} from './asset-lab-coach-curve';
import { isElAb3, elAb3 } from '../shared/coach-templates';
import { Container } from '../rendering/scene';
import {
  createAnimatedCompartmentCoach,
  updateCoachMotion,
} from '../rendering/compartment-coach-animation';
import { coachPreviewMotion } from './asset-lab-coach-preview';
import { COACH_LIVERIES } from '../rendering/compartment-coach-spec';
import type { CoachLivery } from '../rendering/compartment-coach-spec';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

const d3Setup = () =>
  new URLSearchParams(location.search).get('setup') === 'el-d3';
const gastellSetup = () =>
  new URLSearchParams(location.search).get('setup') === 'el-ab3';
export const compartmentCoachSetup = () =>
  typeof location !== 'undefined' &&
  ['el-d3', 'el-ab3', 'abteilwagen', 'abteilwagen-kurve'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export const compartmentCoachZoom = () =>
  coachCurveSetup()
    ? Math.max(1, (document.querySelector('#viewport')!.clientWidth - 40) / 70)
    : Math.min(
        (document.querySelector('#viewport')!.clientWidth - 40) / 32,
        (document.querySelector('#viewport')!.clientHeight - 60) / 42,
      );
export function compartmentCoachCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(COACH_LIVERIES).flatMap(([variant, v]) =>
      [false, true].map((side) => [
        `coach-${side ? 'side' : 'model'}:${variant}`,
        {
          label: `Abteilwagen · Entwurf · ${side ? 'Seitenansicht · ' : ''}${v.label}`,
          prefix: 'ABT',
          category: 'vehicle',
          object: { type: 'coach', variant },
          vehicle: () => coachPrototype(variant),
        },
      ]),
    ),
  );
}
function coachPrototype(variant: string) {
  const c = wagonClasses.find((c) => c.key === variant)!;
  return wagonVehicle(c, {
    id: `lab-abteilwagen-${variant}`,
    number:
      variant === 'el073'
        ? '1204'
        : isElAb3(variant)
          ? elAb3[variant].number
          : COACH_LIVERIES[variant as CoachLivery].label,
    owner: 'Grafikvorschau',
  });
}
export function compartmentCoachDefaults(): LabAsset[] {
  if (coachCurveSetup()) return coachCurveDefaults();
  const el = gastellSetup() || d3Setup();
  return Object.keys(COACH_LIVERIES)
    .filter((k) =>
      d3Setup()
        ? k === 'd3' || k === 'el073'
        : k !== 'el073' && isElAb3(k) === el,
    )
    .flatMap((variant, i) =>
      [false, true].map((side) => ({
        id: `${String.fromCharCode(65 + i)}0${side ? 2 : 1}`,
        kind: `coach-${side ? 'side' : 'model'}:${variant}`,
        x: side ? 8 : -8,
        y: (el ? -4 : -16) + i * 8,
        angle: side ? 0 : Math.PI / 9,
      })),
    );
}
export function drawLabCompartmentCoach(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  if (restoreNature(view, asset)) {
    updateCoachMotion(
      view.hits.get(asset.id)!.children[1] as Container,
      coachPreviewMotion(asset, state),
    );
    return;
  }
  const car = coachDrawing(view, asset);
  car.position.set(asset.x, asset.y);
  car.label = `vehicle:${asset.kind}:model`;
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  retainNature(view, asset, car);
  updateCoachMotion(
    car.children[1] as Container,
    coachPreviewMotion(asset, state),
  );
}
function coachDrawing(view: LabView, asset: LabAsset) {
  const side = asset.kind.startsWith('coach-side:'),
    variant = asset.kind.split(':')[1] as CoachLivery;
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  const car = new Container();
  car.addChild(
    coachCurveSetup() && asset.id.startsWith('K')
      ? coachCurveTrack(asset)
      : comparisonTrack(angle, side),
    createAnimatedCompartmentCoach(
      variant,
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      wagonClasses.find((c) => c.key === variant)!.length,
    ),
  );
  return car;
}
export function describeCompartmentCoach() {
  if (!compartmentCoachSetup()) return;
  if (d3Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'D3 · Ib 11 · IV. Klasse';
    document.querySelector('footer')!.textContent =
      'A · E.L. 1204 · de Dietrich 1907   B · Preußen 2525 · vereinfachte Fensterteilung';
    return;
  }
  if (gastellSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'E.L. · AB3 · Gastell';
    document.querySelector('footer')!.textContent =
      'A · Nr. 887 · 8,90 m Achsstand   B · Nr. 913 · 9,30 m Achsstand';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Abteilwagen · gemeinsamer Baukasten · Längen nach Fahrzeugkatalog · 3 Achsen · Oberlichtdach';
  document.querySelector('footer')!.textContent = coachCurveSetup()
    ? 'K01 B3 · K02 C3 · K03 D3 · K04 AB3 · K05 BC3. Alle fünf Varianten in beiden Ausrichtungen vom geraden Gleis in den Bogen. Animationsregler: Radlauf oder Türen je Wagenseite; reine Lab-Vorschau.'
    : 'A C3 braun · B B3 grün · C D3 grau · D AB3 grün mit Zierlinien · E BC3 grün/braun. 01 schräg · 02 Seite. Längen und Achsstände nach den zugeordneten Baumustern I 18, I 11a, Ib 11, I 5a und I 14. Fensteraufteilung vereinfacht; B3 ohne Abort. Animationsregler: Radlauf oder Türen je Wagenseite.';
}
