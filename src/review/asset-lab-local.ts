import { mixedDefaults } from './bay-mixed';
import { mixedGoods } from '../shared/bay-mixed';
import { isGci } from '../shared/el-gci';
import { summerCar } from '../shared/saxon-summer';
import { prComparison } from './pr-comparisons';
export { prComparison };
import {
  prVan,
  prExtra,
  prOpen,
  pr84,
  prCovered,
  prExtended,
} from '../shared/pr-local';
import {
  badenFirst,
  baden11,
  baden90,
  badenCi,
  badenBogieCar,
  baden99Car,
  badenWideCar,
} from '../shared/baden-local';
import { earlyCar } from '../shared/wue-early';
import { placedGwl, createGwl } from '../rendering/bay-gwl';
import { placedPost } from '../rendering/bay-post';
import { updateLocal } from '../rendering/bay-local-motion';
import { createPost } from '../rendering/bay-post-drawing';
import { previewLocalPost } from './asset-lab-local-post';
import { objectPreview } from './asset-lab-preview-model';
import { createLocal } from '../rendering/bay-local-drawing';
import { localCars, placedLocal, type LocalKey } from '../rendering/bay-local';
import { Container } from '../rendering/scene';

import { coachPreviewMotion } from './asset-lab-coach-preview';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
const matchesSetup = (id: string) =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === id;
export const prSeriesSetup = () => matchesSetup('pr-serien');
export const prLongSetup = () => matchesSetup('pr-84');
export const prExtraSetup = () => matchesSetup('pr-86b');
export const pr86Setup = () =>
  !!prComparison() ||
  prSeriesSetup() ||
  prLongSetup() ||
  prExtraSetup() ||
  matchesSetup('pr-86');
export const gwlSetup = () => matchesSetup('bay-gwl');
export const packSetup = () => matchesSetup('bay-pack');
export const badenWideSetup = () => matchesSetup('bad-02');
export const baden99Setup = () => matchesSetup('bad-99');
export const badenFourSetup = () => matchesSetup('bad-vier') || baden99Setup();
export const cidSetup = () => matchesSetup('bad-87');
export const badenCiSetup = () => matchesSetup('bad-ci');
export const baden90Setup = () => matchesSetup('bad-95');
export const baden11Setup = () => matchesSetup('bad-11');
export const badenSetup = () =>
  badenWideSetup() ||
  badenFourSetup() ||
  cidSetup() ||
  badenCiSetup() ||
  baden90Setup() ||
  baden11Setup() ||
  matchesSetup('bad-lokal');
export const earlySetup = () => matchesSetup('wue-abc');
export const americanSetup = () => earlySetup() || matchesSetup('wue99');
export const olderSetup = () => matchesSetup('wue-alt');
export const swabianSetup = () =>
  americanSetup() || olderSetup() || matchesSetup('wue08');
export const mixedSetup = () => matchesSetup('baywechsel');
export const summerSetup = () =>
  matchesSetup('baywechsel') ||
  matchesSetup('saxsummer') ||
  matchesSetup('elgci');
export const localSetup = () =>
  summerSetup() ||
  pr86Setup() ||
  badenSetup() ||
  swabianSetup() ||
  gwlSetup() ||
  packSetup() ||
  matchesSetup('bay-lokal');
const cars = Object.keys(localCars) as LocalKey[];
export { localCatalogue } from './local-catalogue';
function packDefaults(): LabAsset[] {
  return [
    {
      id: 'P1',
      kind: 'local:pwpostl:back',
      x: -5.2,
      y: -6.45,
      angle: Math.PI,
    },
    { id: 'P2', kind: 'local:cl06a:back', x: 5.2, y: -6.45, angle: Math.PI },
    {
      id: 'P3',
      kind: 'local:pwpostl:model',
      x: -5.2,
      y: -1,
      angle: Math.PI + 0.34,
    },
    { id: 'P4', kind: 'local:pwpostl:model', x: 5.2, y: -1, angle: 0.34 },
    { id: 'P5', kind: 'local:pwpostl:inside', x: -5.2, y: 7.4, angle: -0.23 },
    { id: 'P6', kind: 'local:pwpostl:side', x: 5.2, y: 7.4, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 15, y: 0, angle: 0 },
  ];
}
function localSelection(k: LocalKey) {
  if (matchesSetup('elgci')) return isGci(k);
  if (summerSetup()) return summerCar(k);
  const comparison = prComparison();
  if (comparison) return Object.hasOwn(comparison.cars, k);
  if (prLongSetup()) return Object.hasOwn(pr84, k);
  if (pr86Setup()) return Object.hasOwn(prExtraSetup() ? prExtra : prOpen, k);
  if (badenWideSetup()) return badenWideCar(k);
  if (baden99Setup()) return baden99Car(k);
  if (badenFourSetup()) return badenBogieCar(k);
  if (cidSetup()) return k === 'badCid87' || k === 'badCi92';
  if (badenCiSetup()) return Object.hasOwn(badenCi, k);
  if (baden90Setup()) return Object.hasOwn(baden90, k);
  if (badenSetup())
    return Object.hasOwn(baden11Setup() ? baden11 : badenFirst, k);
  if (earlySetup()) return earlyCar(k);
  if (americanSetup())
    return k === 'wueGep' || k === 'wueBC39' || k === 'wueC72';
  if (olderSetup()) return k === 'wueE' || k === 'wueE4';
  if (swabianSetup()) return k === 'ci05' || k === 'di08';
  return k === 'cl06a' || k === 'cl06b' || k === 'bcl05';
}
function localOffset(j: number) {
  if (summerSetup()) return (j - 0.5) * 10.25;
  const comparison = prComparison();
  if (comparison)
    return (j - (Object.keys(comparison.cars).length - 1) / 2) * 12;
  if (prLongSetup()) return (j - 1) * 11.8;
  if (pr86Setup()) return (j - 0.5) * 10.25;
  if (badenWideSetup()) return (j - 1) * 19.35;
  if (badenSetup()) return (j - 0.5) * (badenFourSetup() ? 18.25 : 14.6);
  if (earlySetup()) return (j - 2) * 15.6;
  if (americanSetup()) return (j - 1) * 15.6;
  return swabianSetup() ? (j - 0.5) * 14 : (j - 1) * 10.25;
}
export function localDefaults(): LabAsset[] {
  if (matchesSetup('baywechsel')) return mixedDefaults();
  if (prSeriesSetup()) return seriesRows();
  if (gwlSetup())
    return packDefaults().map((a) => ({
      ...a,
      kind:
        a.id === 'P2' ? 'local:pwpostl:back' : a.kind.replace('pwpostl', 'gwl'),
    }));
  if (packSetup()) return packDefaults();
  return localRows();
}
function seriesRows(): LabAsset[] {
  const keys = [
    ...Object.keys(pr84),
    ...Object.keys(prOpen),
    ...Object.keys(prExtra),
    ...Object.keys(prCovered),
    ...Object.keys(prExtended),
  ];
  return [
    ...keys.map((k, i) => ({
      id: 'PR' + i,
      kind: 'local:' + k + ':side',
      x: ((i % 3) - 1) * 12,
      y: (Math.floor(i / 3) - 3) * 5.5,
      angle: 0,
    })),
    ...seriesDetails(),
  ];
}
function seriesDetails(): LabAsset[] {
  return [
    {
      id: 'PWI-IN',
      kind: 'local:prPwi99:inside',
      x: 12,
      y: 11,
      angle: 0.14,
    },
    {
      id: 'POST-IN',
      kind: 'local:prPPost86:inside',
      x: -12,
      y: 16.5,
      angle: 0.14,
    },
    {
      id: 'POST-B',
      kind: 'local:prPPost86:back',
      x: 0,
      y: 16.5,
      angle: Math.PI,
    },
    { id: 'PWI-B', kind: 'local:prPwi99:back', x: 12, y: 16.5, angle: Math.PI },
    { id: 'REF', kind: 'interlocking', x: 21, y: -11, angle: 0 },
  ];
}
function localRows(): LabAsset[] {
  const rows = [
    ['side', badenWideSetup() || badenFourSetup() ? -8.75 : -8.1, 0],
    ['model', -3.4, badenWideSetup() || badenFourSetup() ? 0.16 : 0.24],
    ['back', 3.8, Math.PI],
    ['inside', 8.6, badenWideSetup() || badenFourSetup() ? -0.14 : -0.18],
  ] as const;
  return [
    ...rows.flatMap(([mode, y, angle], i) =>
      cars.filter(localSelection).map((key, j) => ({
        id: 'L' + i + j,
        kind: 'local:' + key + ':' + mode,
        x: localOffset(j),
        y,
        angle,
      })),
    ),
    {
      id: 'REF',
      kind: 'interlocking',
      x: referenceX(),
      y: -8.3,
      angle: 0,
    },
  ];
}
export function localZoom() {
  const host = document.querySelector('#viewport')!;
  if (badenWideSetup() || prSeriesSetup()) {
    const [width, height] = badenWideSetup() ? [60, 26] : [38, 40];
    return Math.min(
      (host.clientWidth - 22) / width,
      (host.clientHeight - 32) / height,
    );
  }
  if (packSetup() || gwlSetup())
    return Math.min(
      (host.clientWidth - 22) / 22,
      (host.clientHeight - 32) / 23,
    );
  return Math.min(
    (host.clientWidth - 22) /
      (mixedSetup()
        ? 38
        : prLongSetup() || wideComparison()
          ? 37
          : pr86Setup()
            ? 25
            : earlySetup()
              ? 80
              : americanSetup()
                ? 48
                : 31),
    (host.clientHeight - 32) / 25,
  );
}
function platformTitle() {
  if (matchesSetup('elgci'))
    return 'E.L. · Gci 32538 de Dietrich und 32539 MAN';
  if (matchesSetup('baywechsel'))
    return 'Bayern · 47 201 als Güter- und Personenwagen · 47 701 Nwl';
  if (summerSetup()) return 'Sachsen · Sommerwagen 6046 und Umbau IV. Klasse';
  if (prSeriesSetup()) return 'Preußen · Nebenbahnwagen 1883–1899';
  const comparison = prComparison();
  if (comparison) return 'Preußen · ' + comparison.title;
  if (prLongSetup()) return 'Preußen · Lange Nebenbahnwagen von 1883/84';
  if (prExtraSetup()) return 'Preußen · Ci pr 86b und Di pr 86';
  if (pr86Setup()) return 'Preußen · BCi pr 86 und Ci pr 86';
  if (badenWideSetup()) return 'Baden · ABBi 1903, ABCCi und CCi 1902';
  if (baden99Setup()) return 'Baden · ABBi und CCi 1899';
  if (badenFourSetup()) return 'Baden · ABBi 1896 und CCi 1897';
  if (cidSetup()) return 'Baden · Ci bad 92 und Cid 87 Nr. 7963';
  if (badenCiSetup()) return 'Baden · Ci bad 92 und Ci bad 10';
  if (baden90Setup()) return 'Baden · BCi bad 95 und Bi bad 98';
  if (baden11Setup()) return 'Baden · BCi bad 11 und Di bad 11';
  if (badenSetup()) return 'Baden · Bi bad 12 und Ci bad 01';
  if (earlySetup()) return 'Württemberg · Litera A, B und C';
  if (americanSetup()) return 'Württemberg · BC 39, C4 72 und GEP 13';
  if (olderSetup()) return 'Württemberg · Litera E und Umzeichnung E4';
  return 'Württemberg · Ci wü 05 und Di wü 08';
}
export function describeLocal() {
  if (summerSetup() || swabianSetup() || badenSetup() || pr86Setup()) {
    document.querySelector('.toolbar > span')!.textContent = platformTitle();
    document.querySelector('footer')!.textContent =
      'Seitenansicht, Schrägansicht, Gegenseite und Innenraum.';
    return;
  }
  if (gwlSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · GwL Bay 96 · Blatt 631';
    document.querySelector('footer')!.textContent =
      'Oben links der GwL Bay 96, rechts der PwPostL Bay 06. Darunter beide Bühnen, Laderaum und Seitenansicht.';
    return;
  }
  if (packSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · PwPostL Bay 06 · Blatt 606';
    document.querySelector('footer')!.textContent =
      'Oben mit CL Bay 06a zum Vergleich. Darunter beide Stirnseiten und der Innenraum mit Postabteil an der Bühne.';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Bayern · Lokalbahn um 1910 · BCL Bay 05  |  CL Bay 06a  |  CL Bay 06b';
  document.querySelector('footer')!.textContent =
    'Von links nach rechts BCL Bay 05 (II/III), CL Bay 06a (III) und CL Bay 06b (III mit Dienstabteil). Darunter Schrägansicht, Gegenseite und Innenraum. Stellwerk rechts zum Maßvergleich.';
}
function layout(a: LabAsset) {
  const [, id, mode] = a.kind.split(':');
  const v = id as LocalKey | 'pwpostl' | 'gwl',
    flat = mode === 'side' || mode === 'back';
  const angle = flat ? (Math.cos(a.angle) < 0 ? Math.PI : 0) : a.angle;
  return { v, flat, angle, inside: mode === 'inside' };
}
export function drawLocalAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { flat, angle, inside, v } = layout(a);
  const parts =
    v === 'gwl'
      ? placedGwl(angle, inside)
      : v === 'pwpostl'
        ? placedPost(angle, inside)
        : placedLocal(v, angle, inside);
  drawEngineAnchors(view, a, state, parts, flat);
}
export function drawLocal(view: LabView, a: LabAsset, state: LabState) {
  const { v, angle, flat, inside } = layout(a);
  if (!restoreNature(view, a)) {
    const car = new Container({ label: 'vehicle:' + a.kind });
    const materials = { ...view.coalMaterials, ...view.platformMaterials };
    const build = () =>
      v === 'gwl'
        ? createGwl(materials, angle, flat, inside)
        : v === 'pwpostl'
          ? createPost(materials, angle, flat, inside)
          : createLocal(v, materials, angle, flat, inside);
    car.position.set(a.x, a.y);
    car.addChild(
      comparisonTrack(angle, flat, v === 'bayNwl' ? 6 : 5),
      flat ? build() : gpuScope(build),
    );
    view.cars.addChild(car);
    view.hits.set(a.id, car);
    retainNature(view, a, car);
  }
  const object = view.hits.get(a.id)!.children[1] as Container;
  applyMotion(object, a, state, angle, v);
}
function applyMotion(
  object: Container,
  a: LabAsset,
  state: LabState,
  angle: number,
  v: LocalKey | 'pwpostl' | 'gwl',
) {
  const motion = coachPreviewMotion({ ...a, angle }, state);
  if (
    v === 'pwpostl' ||
    v === 'gwl' ||
    v === 'oldPost' ||
    v === 'wueGep' ||
    v === 'elMan' ||
    prVan(v) ||
    mixedGoods(v)
  )
    return previewLocalPost(object, { ...a, angle }, state, motion);
  const { value } = objectPreview(state, a);
  if (v === 'cl06b' && (value === 'hatchOpen' || value === 'hatchClosed'))
    updateLocal(object, {
      ...motion,
      door: 0,
      serviceDoor: value === 'hatchOpen' ? motion.door : 1 - motion.door,
    });
  else updateLocal(object, { ...motion, serviceDoor: 0 });
}

function wideComparison() {
  return badenFourSetup() || Object.keys(prComparison()?.cars ?? {}).length > 2;
}
function referenceX() {
  if (badenWideSetup()) return 34;
  if (wideComparison()) return 25;
  return prLongSetup() || prComparison()
    ? 21
    : pr86Setup()
      ? 14
      : earlySetup()
        ? 44
        : americanSetup()
          ? 28
          : 21;
}
