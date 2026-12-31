import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { SSML } from '../rendering/ssml-spec';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import { saxSsmlDefaults, saxSsmlNumbers, saxSsmlWagon } from './saxon-ssml';
export const saxSsmlSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxssml';
export const ssmlSetup = () =>
  saxSsmlSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'ssml');
const VIEWS = {
  model: 'Schrägansicht · leer',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Bremserhaus-Stirnseite',
  rear: 'Andere Stirnseite',
  rails: 'Schienen',
  profiles: 'Stahlprofile',
  vehicles: 'Lastkraftwagen',
  machines: 'Maschinen',
  boards: 'Bretterladung · Formbeispiel',
  'boards-low': 'Bretterladung · Teilmenge',
  turned: 'Drehgestelle ausgeschwenkt',
};
export function ssmlCatalogue(): Record<string, Definition> {
  const all = standardCatalogue();
  for (const number of saxSsmlNumbers) {
    for (const view of ['model', 'side', 'opposite', 'boards'] as const) {
      all['ssml:' + number + ':' + view] = {
        ...all['ssml:' + view],
        label: 'Sachsen · SSml ' + number + ' · ' + VIEWS[view],
        vehicle: () => saxSsmlWagon(number, view === 'boards'),
      };
    }
  }
  return all;
}
function standardCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [
      ...Object.entries(VIEWS),
      ['bogie', 'Drehgestell einzeln · Schrägansicht'],
      ['bogieSide', 'Drehgestell einzeln · Seitenansicht'],
    ].map(([view, label]) => [
      'ssml:' + view,
      {
        label: 'SSml A3 · ' + label,
        prefix: 'SS',
        category: 'vehicle',
        object: { type: 'ssml', variant: view },
        vehicle: labVehicle,
      },
    ]),
  );
}
function labVehicle() {
  return {
    ...wagonVehicle(
      wagonClasses.find((c) => c.key === 'ssml')!,
      { id: 'lab-ssml', number: 'Magdeburg 88091', owner: 'Grafikstudie' },
    ),
    length: SSML.length,
  };
}
export function ssmlDefaults(): LabAsset[] {
  return saxSsmlSetup() ? saxSsmlDefaults() : standardDefaults();
}
function standardDefaults() {
  return Object.keys(VIEWS)
    .map((view, i) => ({
      id: 'A' + String(i + 1).padStart(2, '0'),
      kind: 'ssml:' + view,
      x: i < 4 ? -12 : 12,
      y: -15 + (i % 4) * 8,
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
    }))
    .concat([
      { id: 'REF', kind: 'interlocking', x: 0, y: 18, angle: 0 },
      { id: 'B01', kind: 'flat:a11:model', x: -12, y: 26, angle: Math.PI / 10 },
      {
        id: 'B02',
        kind: 'flat:iid5-cab:model',
        x: 12,
        y: 26,
        angle: Math.PI / 10,
      },
    ]);
}
export const ssmlZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 60) / 50,
    (document.querySelector('#viewport')!.clientHeight - 60) / 50,
  );
export function describeSsml() {
  if (!ssmlSetup()) return;
  if (saxSsmlSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · SSml 35427 und 35453';
    document.querySelector('footer')!.textContent =
      'Links 35427 mit Steckrungen, rechts 35453 leer mit Rungentaschen. Darunter beide Seitenansichten und das Stellwerk zum Vergleich.';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'SSml A3 · Blattfeder-Drehgestelle und Bremserhaus mit flachem Dach';
  document.querySelector('footer')!.textContent =
    'A01 schräg · A02 Seite · A03 Gegenseite · A04/A05 Stirnseiten · A06 Schienen · A07 Bretter · A08 Drehgestelle. B01 A11, B02 II d 5, REF Stellwerk. Lokale 17,10-m-Studie mit 10 m Drehzapfenabstand und 2 m Drehgestellradstand; 17,10 m LüP auch im Spielkatalog. Einzelansichten über Objektsuche „Drehgestell einzeln“. Im Spiel, Katalog und Kaufangebot eingebunden; Schienen bleiben ein Lab-Formbeispiel.';
}
