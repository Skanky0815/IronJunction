import {
  administrations,
  markCanvas,
  marks,
  type Mark,
} from '../rendering/lettering/ownership/marks';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const marksSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wagenzeichen';

const key = (id: Mark) => 'omk-side:platform:' + id;
export const labMark = (kind: string) =>
  administrations.find((id) => key(id) === kind);

export function markCatalogue(base: Definition): Record<string, Definition> {
  return Object.fromEntries(
    administrations.map((id) => [
      key(id),
      {
        ...base,
        label: 'Omk · Eigentumszeichen · ' + marks[id].name,
      },
    ]),
  );
}

export function markDefaults(): LabAsset[] {
  return administrations.map((id, i) => ({
    id: 'W0' + (i + 1),
    kind: key(id),
    x: i % 2 ? 5.5 : -5.5,
    y: i < 2 ? -1.65 : 3.65,
    angle: 0,
  }));
}

export function markZoom() {
  const view = document.querySelector('#viewport')!;
  return Math.min(80, view.clientWidth / 22, view.clientHeight / 12);
}

function detail(id: Mark, index: number) {
  const figure = document.createElement('figure');
  const label = document.createElement('figcaption');
  label.textContent =
    (index < 4 ? 'W0' + (index + 1) + ' · ' : '') + marks[id].name;
  const canvas = document.createElement('canvas');
  const source = markCanvas(id);
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.getContext('2d')!.drawImage(source, 0, 0);
  canvas.setAttribute('aria-label', 'Eigentumszeichen ' + marks[id].name);
  figure.append(canvas, label);
  return figure;
}

export function showMarkStudy() {
  const row = document.createElement('div');
  row.className = 'mark-study';
  row.id = 'zeichen';
  row.append(
    ...[
      ...administrations,
      'preussenCoach' as const,
      'preussenLoco' as const,
      'reichspost' as const,
    ].map(detail),
  );
  const gallery = document.createElement('section');
  gallery.id = 'wagenpark';
  document.querySelector('main')!.after(gallery);
  void import('./WagonStudy').then(({ showWagons }) => showWagons(gallery));
  if (location.hash === '#zeichen')
    requestAnimationFrame(() => row.scrollIntoView());
  document.querySelector('#viewport')!.before(row);
  const link = document.createElement('a');
  link.href = '#wagenpark';
  link.textContent = 'Alle Wagen ansehen ↓';
  document.querySelector('.toolbar')!.append(link);
  document.querySelector('.toolbar > span')!.textContent =
    'Eigentumszeichen · Detail und Wagenansicht';
  document.querySelector('footer')!.textContent =
    'Oben vier Güterwagenzeichen am Omk sowie die Zeichen für Reisezugwagen, Loks und Reichspost. Die Wagenübersicht zeigt die Positionen aller fertigen Modelle.';
}
