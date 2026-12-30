import { startStation } from '../../simulation/district';
import { breakDown } from '../../simulation/locomotive-damage';
import type { LocomotiveDefect } from '../../shared/types';
import type { TestLevel } from '../kit';

const TRACK = 'g4';

export function engineOnTrack() {
  const s = startStation('falkenried');
  s.interlockingMode = 'automatic';
  const c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
  c.path = [{ edgeId: TRACK, direction: 1 }];
  c.head = 160;
  c.status = 'Bereit';
  s.vehicles['lok-01'].facing = 1;
  return s;
}

export function brokenEngine(defect: LocomotiveDefect) {
  const s = engineOnTrack();
  const c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
  if (defect === 'dry' || defect === 'boiler') s.vehicles['lok-01'].water = 0;
  if (defect === 'clinker') s.vehicles['lok-01'].slagKg = 40;
  if (defect === 'smokebox') s.vehicles['lok-01'].smokeboxKg = 8;
  breakDown(s, c, s.vehicles['lok-01'], defect);
  return s;
}

export function approach(target: 'wagon' | 'buffer') {
  const s = engineOnTrack();
  const c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = 60;
  if (target === 'buffer') return s;
  const wagon = s.consists.find((x) => x.vehicleIds.includes('wagen-04'))!;
  wagon.path = [{ edgeId: 'saw', direction: 1 }];
  wagon.head = 185;
  return s;
}

function nearlyDry() {
  const s = engineOnTrack();
  s.vehicles['lok-01'].water = 402;
  return s;
}

const broken = {
  dry: 'Feuer gelöscht',
  clinker: 'Rost verschlackt',
  boiler: 'Kesselschaden',
  smokebox: 'Rauchkammertür verzogen',
  cylinder: 'Zylinderdeckel gebrochen',
};

export function levels(): TestLevel[] {
  return [
    {
      id: 'lokschaden-vorwarnung',
      title: { name: 'Falkenried', kind: 'Lokschaden · Wasser fast leer' },
      build: nearlyDry,
    },
    {
      id: 'lokschaden-wagen',
      title: { name: 'Falkenried', kind: 'Lokschaden · Auf Wagen auffahren' },
      build: () => approach('wagon'),
    },
    {
      id: 'lokschaden-prellbock',
      title: {
        name: 'Falkenried',
        kind: 'Lokschaden · Auf Prellbock auffahren',
      },
      build: () => approach('buffer'),
    },
    ...(Object.keys(broken) as LocomotiveDefect[]).map((defect) => ({
      id: 'lokschaden-' + defect,
      title: { name: 'Falkenried', kind: 'Lokschaden · ' + broken[defect] },
      build: () => brokenEngine(defect),
    })),
  ];
}
