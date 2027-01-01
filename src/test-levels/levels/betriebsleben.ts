import { storeState } from '../../simulation/economy-state';
import { startStation } from '../../simulation/district';
import { tick } from '../../simulation/engine';
import type { TestLevel } from '../kit';

const cases = [
  ['falkenried', 'saegewerk', 'Sägewerk'],
  ['falkenried', 'bretter', 'Bretter zur Trockenhalle'],
  ['falkenried', 'schotter', 'Siebhalle und Schotterboxen'],
  ['falkenried', 'sackkarre', 'Güterabfertigung · Sackkarre'],
  ['falkenried', 'schuppen', 'Güterabfertigung · Frachtzettel'],
  ['falkenried', 'post', 'Güterschuppen · Postbeutel'],
  ['falkenried', 'ziegel', 'Freiladerampe · Ziegel'],
  ['falkenried', 'ladestrasse', 'Ladestraße · Kohlebansen'],
  ['kleinwalde', 'holzplatz', 'Holzplatz · Zweimannsäge'],
  ['kleinwalde', 'holzruecken', 'Holzplatz · Stämme rücken'],
  ['kleinwalde', 'kohlenhof', 'Kleinwalde · Kohle ausliefern'],
  ['kleinwalde', 'getreide', 'Landrampe · Getreidesäcke'],
  ['kleinwalde', 'landrampe', 'Landrampe · Kartoffeln'],
  ['westhafen', 'kartoffelkarre', 'F2 · Kartoffelsäcke'],
  ['westhafen', 'holz', 'Holzlager F1'],
  ['westhafen', 'kartoffeln', 'Lebensmittelschuppen F2'],
  ['westhafen', 'kisten', 'Frachtkai L1'],
  ['westhafen', 'kohle', 'Kohleverladung K2/K3'],
  ['westhafen', 'hofkarre', 'G4 · Kartoffelsäcke'],
  ['westhafen', 'ladehof', 'Ladehof G4'],
  ['westhafen', 'fisch', 'Fischschuppen K1'],
] as const;
export function levels(): TestLevel[] {
  return cases.flatMap(([station, key, name]) =>
    [false, true].map((closed) => ({
      id: 'betrieb-' + key + (closed ? '-ruhe' : ''),
      title: { name, kind: closed ? 'Feierabend' : 'Bei der Arbeit' },
      build() {
        const s = startStation(station, false);
        if (key === 'kohlenhof') storeState(s, 'kwCoal', 'Kohle')!.amount = 9;
        const evening = key === 'schotter' ? 22.5 : 20.25;
        s.time = (closed ? evening : 10) * 3600;
        if (!closed && key === 'sackkarre') s.time += 54;
        if (!closed && (key === 'getreide' || key === 'kartoffelkarre'))
          s.time += 5;
        if (!closed && key === 'kohlenhof') s.time += 19;
        if (!closed && key === 'holz') s.time += 18;
        if (!closed && key === 'bretter') s.time += 12;
        if (!closed && (key === 'schotter' || key === 'kohle')) s.time += 12;
        s.paused = false;
        for (let i = 0; i < 30; i++) tick(s);
        s.events.length = 0;
        return s;
      },
    })),
  );
}
