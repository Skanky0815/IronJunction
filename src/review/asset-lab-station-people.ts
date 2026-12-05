import { STATION_PALETTES } from '../rendering/station-people-palette';
import { STATION_PEOPLE } from '../rendering/station-people-spec';
import type { LabAsset } from './asset-lab-state';
export const stationPeopleSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'station-people';
export const stationSceneLabels = {
  'station-empty': 'Leer · keine Wartenden',
  'station-scene': 'Normal · 6 Wartende',
  'station-full': 'Voll · alle freien Warteplätze',
  'station-alternative': 'Andere Verteilung · 6 Wartende',
  'station-slots': 'Warteplätze sichtbar · 6 Wartende',
};
export const stationPeopleLabels = {
  ...Object.fromEntries(
    Object.entries(STATION_PEOPLE).flatMap(([key, s]) =>
      personLabels(key, s.label),
    ),
  ),
  ...stationSceneLabels,
};
export function stationPeopleDefaults(): LabAsset[] {
  return [
    { id: 'S01', kind: 'personnel:station-scene', x: 0, y: 3, angle: 0.08 },
    ...Object.keys(STATION_PEOPLE).map((kind, i) => ({
      id: `R0${i + 1}`,
      kind: `personnel:${kind}`,
      x: -7.5 + i * 3,
      y: 9,
      angle: 0.65,
    })),
    ...Object.keys(STATION_PEOPLE)
      .filter((kind) => kind !== 'stationmaster')
      .map((kind, i) => ({
        id: `L0${i + 1}`,
        kind: `personnel:${kind}--${['sand', 'burgundy', 'olive', 'slate', 'sand'][i]}-no-luggage`,
        x: -7.5 + i * 3,
        y: 12.2,
        angle: 0.65,
      })),
  ];
}
export function describeStationPeople() {
  document.querySelector('.toolbar > span')!.textContent =
    'Bahnhofsleben · Kleidung um 1910 · Gestaltungsprobe';
  document.querySelector('footer')!.textContent =
    'R01 Reisender mit Koffer · R02 Dame mit Hut · R03 Reisende mit Schürze · R04 Arbeiter · R05 Kind im Matrosenanzug · R06 Stationsvorsteher mit Taschenuhr. L01–L05 zeigen dieselben Reisenden ohne Gepäck in weiteren Farben. Im Objektkatalog gibt es Original, Sand/Braun, Oliv/Grau, Bordeaux/Braun und Blaugrau für jeden Reisendentyp. In S01 belegt eine gemischte Gruppe freie Warteplätze. Oben zwischen leer, normal, voll, anderer Verteilung und sichtbaren Warteplätzen wechseln. Bank, Laterne, Durchgänge und Bahnsteigkante bleiben frei. Einzelne Figuren auswählen und zoomen; Maße in Metern, keine Boden- oder Schlagschatten. Statische Probe ohne Fahrgastlogik und ohne Einbau in die laufende Spielwelt. Kleidung an Vorbildern um 1910 orientiert, Farben und Uniformdetails vereinfacht.';
}

function personLabels(key: string, label: string) {
  if (key === 'stationmaster') return [[key, label]];
  return Object.entries(STATION_PALETTES).flatMap(([palette, c]) => {
    const base = palette === 'original' ? key : `${key}--${palette}`;
    const name = palette === 'original' ? label : `${label} · ${c.label}`;
    return [
      [base, name],
      [`${base}-no-luggage`, `${name} · ohne Gepäck`],
    ];
  });
}
