import { bayCoveredSetup } from './asset-lab-bay-covered';
import {
  bareSetup,
  pfalzSetup,
  topfSetup,
  topfSideView,
} from './asset-lab-topf';
import { saxNSetup } from './saxon-n';
import {
  esslingenSetup,
  esslingenDefaults,
  describeEsslingen,
} from './asset-lab-esslingen';
import {
  feldSetup,
  beerSetup,
  beerDefaults,
  beerZoom,
  describeBeer,
} from './asset-lab-beer-setup';
import {
  landSetup,
  saxA8Setup,
  a8Setup,
  a8Defaults,
  describeA8,
} from './asset-lab-a8-setup';
import {
  talbotSetup,
  otSetup,
  otDefaults,
  describeOt,
} from './asset-lab-ot-setup';
import {
  saxA7Setup,
  saxA6Setup,
  shortSetup,
  workSetup,
  shortDefaults,
  describeShort,
} from './asset-lab-short-setup';
import {
  kesselSetup,
  kesselDefaults,
  bayTankSetup,
  rostockSetup,
  saxonTankSetup,
  describeKessel,
} from './asset-lab-kessel-setup';
import { nmSetup, nmDefaults, describeNm } from './asset-lab-nm';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import { iic13Setup, iic13Defaults, describeIic13 } from './asset-lab-iic13';
import {
  fischwagenSetup,
  fischwagenDefaults,
  describeFischwagen,
} from './asset-lab-fischwagen-setup';
import { pfwSetup, pfwDefaults, describePfw } from './asset-lab-pfw';
export const gmlSetup = () =>
  esslingenSetup() ||
  beerSetup() ||
  shortSetup() ||
  a8Setup() ||
  otSetup() ||
  (typeof location !== 'undefined' &&
    [
      'baymilch',
      'bayp',
      'mffep',
      'saxp',
      'saxp2',
      'saxp3',
      'saxp4',
      'topf',
      'topf-pfalz',
      'topf-leer',
      'kessel',
      'gml',
      'nm',
      'saxn',
      'iic13',
      'pfw',
      'fischwagen',
    ].includes(new URLSearchParams(location.search).get('setup') ?? ''));
export const gmlStorageKey = () =>
  rostockSetup()
    ? 'ironjunction.assetLab.mffep.v2'
    : bayCoveredSetup()
      ? 'ironjunction.assetLab.baymilch.v1'
      : bayTankSetup()
        ? 'ironjunction.assetLab.bayp.v2'
        : bareSetup()
          ? 'ironjunction.assetLab.topf.bare.v1'
          : pfalzSetup()
            ? 'ironjunction.assetLab.topf.pfalz.v1'
            : topfSideView()
              ? 'ironjunction.assetLab.topf.side.v1'
              : topfSetup()
                ? 'ironjunction.assetLab.topf.v1'
                : standardStorageKey();
const standardStorageKey = () =>
  saxA7Setup()
    ? 'ironjunction.assetLab.saxa7.v1'
    : saxA6Setup()
      ? 'ironjunction.assetLab.saxa6.v1'
      : landSetup()
        ? 'ironjunction.assetLab.land-wagen.v1'
        : saxA8Setup()
          ? 'ironjunction.assetLab.saxv.v1'
          : esslingenSetup()
            ? 'ironjunction.assetLab.esslingen.v1'
            : standardKey();
const otStorageKey = () =>
  talbotSetup()
    ? 'ironjunction.assetLab.el-talbot.v3'
    : 'ironjunction.assetLab.ot.v2';
const standardKey = () =>
  beerSetup()
    ? feldSetup()
      ? 'ironjunction.assetLab.saxbeer.v1'
      : 'ironjunction.assetLab.bierwagen.v2'
    : a8Setup()
      ? 'ironjunction.assetLab.a8.v3'
      : otSetup()
        ? otStorageKey()
        : shortSetup()
          ? workSetup()
            ? 'ironjunction.assetLab.x.v5'
            : 'ironjunction.assetLab.a6-a7.v2'
          : kesselSetup()
            ? saxonTankSetup()
              ? 'ironjunction.assetLab.' +
                new URLSearchParams(location.search).get('setup') +
                '.v1'
              : 'ironjunction.assetLab.kessel.v2'
            : nmSetup()
              ? saxNSetup()
                ? 'ironjunction.assetLab.saxn.v2'
                : 'ironjunction.assetLab.nm.v2'
              : fischwagenSetup()
                ? 'ironjunction.assetLab.fischwagen.v1'
                : iic13Setup()
                  ? 'ironjunction.assetLab.iic13.v1'
                  : pfwSetup()
                    ? 'ironjunction.assetLab.pfw.v1'
                    : 'ironjunction.assetLab.gml.v1';
const VIEWS = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Bremserende',
  rear: 'Andere Stirnseite',
  boards: 'Schiebetür offen · Schnittholz',
  loaded: 'Schiebetür offen · Kisten',
};
export function gmlCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [false, true].flatMap((cab) =>
      Object.entries(VIEWS).map(([view, label]) => [
        'gml:' + (cab ? 'cab:' : 'plain:') + view,
        {
          label: 'Gml · ' + (cab ? 'mit' : 'ohne') + ' Bremserhaus · ' + label,
          prefix: 'GM',
          category: 'vehicle',
          object: { type: 'gml', variant: (cab ? 'cab:' : 'plain:') + view },
          vehicle: () => labVehicle(cab),
        },
      ]),
    ),
  );
}
function labVehicle(cab: boolean) {
  return wagonVehicle(
    wagonClasses.find((c) => c.key === (cab ? 'gmlcab' : 'gml'))!,
    {
      id: 'lab-gml',
      number: cab ? 'Erfurt 8751' : 'Erfurt 8835',
      owner: 'Baukasten',
    },
  );
}
const defaultViews = Object.keys(VIEWS).filter((view) => view !== 'boards');
export function gmlDefaults(): LabAsset[] {
  if (esslingenSetup()) return esslingenDefaults();
  if (beerSetup()) return beerDefaults();
  if (a8Setup()) return a8Defaults();
  if (otSetup()) return otDefaults();
  if (nmSetup()) return nmDefaults();
  if (shortSetup()) return shortDefaults();
  if (kesselSetup()) return kesselDefaults();
  if (fischwagenSetup()) return fischwagenDefaults();
  if (iic13Setup()) return iic13Defaults();
  if (pfwSetup()) return pfwDefaults();
  return gmlRows();
}

function gmlRows(): LabAsset[] {
  return [false, true]
    .flatMap((cab, column) =>
      defaultViews.map((view, row) => ({
        id: String.fromCharCode(65 + column) + String(row + 1).padStart(2, '0'),
        kind: 'gml:' + (cab ? 'cab:' : 'plain:') + view,
        x: (column ? 1 : -1) * 9,
        y: -17 + row * 7,
        angle:
          view === 'side'
            ? 0
            : view === 'opposite'
              ? Math.PI
              : view === 'front'
                ? Math.PI / 2
                : view === 'rear'
                  ? -Math.PI / 2
                  : Math.PI / 10,
      })),
    )
    .concat([
      { id: 'REF', kind: 'interlocking', x: -9, y: 29, angle: 0 },
      { id: 'REF2', kind: 'ssml:model', x: 9, y: 29, angle: Math.PI / 10 },
    ]);
}
export const gmlZoom = () =>
  esslingenSetup() || beerSetup()
    ? beerZoom()
    : a8Setup()
      ? Math.min(
          (document.querySelector('#viewport')!.clientWidth - 40) / 25,
          (document.querySelector('#viewport')!.clientHeight - 30) / 42,
        )
      : otSetup() || workSetup()
        ? Math.min(
            (document.querySelector('#viewport')!.clientWidth - 50) /
              (workSetup() ? 42 : talbotSetup() ? 38 : 26),
            (document.querySelector('#viewport')!.clientHeight - 50) /
              (workSetup() ? 22 : 26),
          )
        : kesselSetup()
          ? Math.min(
              (document.querySelector('#viewport')!.clientWidth - 50) /
                (bayTankSetup() ? 35 : 30),
              (document.querySelector('#viewport')!.clientHeight - 50) / 39,
            )
          : Math.min(
              (document.querySelector('#viewport')!.clientWidth - 60) /
                (nmSetup() ? 30 : 39),
              (document.querySelector('#viewport')!.clientHeight - 60) /
                (nmSetup() ? 34 : 55),
            );
export function describeGml() {
  if (!gmlSetup()) return;
  if (esslingenSetup()) return describeEsslingen();
  if (beerSetup()) return describeBeer();
  if (a8Setup()) return describeA8();
  if (otSetup()) return describeOt();
  if (shortSetup()) return describeShort();
  if (kesselSetup()) return describeKessel();
  if (nmSetup()) return describeNm();
  if (fischwagenSetup()) return describeFischwagen();
  if (iic13Setup()) return describeIic13();
  if (pfwSetup()) return describePfw();
  document.querySelector('.toolbar > span')!.textContent =
    'Gml · Großräumiger gedeckter Wagen · Tonnendach';
  document.querySelector('footer')!.textContent =
    'A01–A06 ohne Haus · B01–B06 mit Haus · schräg, Seite, Gegenseite, beide Stirnseiten und offene Schiebetür mit Kisten. REF Stellwerk, REF2 SSml als Hausvergleich. Maßstudie A9: 12,10/12,80 m LüP, 7 m Achsstand. Bremserhaus und seitliche Handläufe wie SSml. Im Spiel, Katalog und Kaufangebot verfügbar.';
}
