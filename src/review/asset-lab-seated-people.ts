import { STATION_PEOPLE } from '../rendering/station-people-spec';
import { STATION_PALETTES } from '../rendering/station-people-palette';
import type { LabAsset } from './asset-lab-state';
export const seatedPeopleSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'seated-people';
export const seatedPeopleLabels = {
  ...Object.fromEntries(
    Object.entries(STATION_PEOPLE)
      .filter(([kind]) => kind !== 'stationmaster')
      .flatMap(([kind, s]) =>
        Object.entries(STATION_PALETTES).map(([palette, c]) => [
          `seated-${kind}--${palette}`,
          `Sitzend · ${s.label} · ${c.label}`,
        ]),
      ),
  ),
  'seated-bench': 'Sitzprobe · Holzbank mit zwei Reisenden',
  'seated-family': 'Sitzprobe · Familie auf der Holzbank',
  'seated-coach': 'Sitzprobe · Abteilwagen geschlossen',
  'seated-coach-cutaway':
    'Sitzprobe · Abteilwagen ohne Dach und eine Seitenwand',
};
export function seatedPeopleDefaults(): LabAsset[] {
  return [
    { id: 'B01', kind: 'personnel:seated-bench', x: -4, y: -4, angle: 0.35 },
    { id: 'B02', kind: 'personnel:seated-family', x: 3, y: -4, angle: 0.35 },
    {
      id: 'C01',
      kind: 'personnel:seated-coach-cutaway',
      x: 0,
      y: 2,
      angle: 0.1,
    },
    { id: 'C02', kind: 'personnel:seated-coach', x: 0, y: 8, angle: -0.1 },
    { id: 'S01', kind: 'interlocking', x: 9, y: -9, angle: 0 },
  ];
}
export function describeSeatedPeople() {
  document.querySelector('.toolbar > span')!.textContent =
    'Sitzende Fahrgäste · Bank und Abteilwagen · Gestaltungsprobe';
  document.querySelector('footer')!.textContent =
    'B01 zwei Reisende auf der Bank · B02 Familie mit Kind · C01 Abteilwagen mit Sitzbänken und Fahrgästen als Einblick ohne Dach und eine Seitenwand · C02 derselbe Wagen geschlossen · S01 Stellwerk als Maßstabsreferenz. Sitzanker folgen den Sitzflächen; Kinder lassen die Füße etwas hängen. Farbvarianten im Katalog. Statische Lab-Probe ohne Einbau in die laufende Spielwelt. Die Wagenfenster sind weiterhin undurchsichtig; zur Prüfung der Sitzenden C01 verwenden.';
}
