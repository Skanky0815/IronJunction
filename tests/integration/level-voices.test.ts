import { assignLoad } from '../helpers/freight-orders';
import { tickShiftVoices } from '../../src/simulation/shift-voices';
import { waitingAtClose } from '../../src/simulation/closing-voices';
import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { voiceText } from '../../src/shared/voice-lines';
import { startStation } from '../../src/simulation/district';
import {
  dispatcherOf,
  driverOf,
  siteCharacter,
  staffCall,
} from '../../src/simulation/level-voices';
import { driverCall, announceTrainCall } from '../../src/simulation/radio';
import { validateSave } from '../../src/persistence/save';

it.each(stationKeys)(
  'ordnet Personal und Anschlussgleise den Daten von %s zu',
  (id) => {
    const s = startStation(id, false);
    const level = levelData(id);
    const c = s.consists.find((c) =>
      c.vehicleIds.includes(level.stock.primary),
    )!;
    expect(driverCall(s, c).speaker).toBe(
      level.voices.drivers[level.stock.primary],
    );
    expect(staffCall(s, 'shunter').speaker).toBe(level.voices.shunter);
    expect(staffCall(s, 'inspector').speaker).toBe(level.voices.inspector);
    for (const site of level.sites) {
      if (!site.siding) continue;
      expect(site.contact).toBeDefined();
      expect(siteCharacter(s, site.siding)).toBe(site.contact);
    }
    if (id !== 'falkenried') expect(siteCharacter(s, 'saw')).toBeUndefined();
    if (id !== 'westhafen') expect(siteCharacter(s, 'k3')).toBeUndefined();
    expect(dispatcherOf(s, 'unbekannt')).toBeUndefined();
  },
  30000,
);

it.each(['westhafen', 'lindenau'] as const)(
  'meldet Züge aus Falkenried in %s mit Hermann Seifert',
  (station) => {
    const s = startStation(station, false);
    announceTrainCall(s, 'falkenried', s.consists[0], 'P 803', '', '');
    expect(s.events.at(-1)?.radio).toMatchObject({
      speaker: 'hermann-seifert',
      from: 'Hermann Seifert · Fdl Falkenried',
    });
  },
);

it('trennt gleiche Lokkennungen und erhält den gemeldeten Nachbarn beim Laden', () => {
  const level = levelData('westhafen');
  const voices = level.voices;
  try {
    level.voices = {
      ...voices,
      drivers: { 'lok-01': 'karl-wendt' },
      dispatchers: { rosenburg: 'friedrich-lehmann' },
    };
    const s = startStation(level.id, false);
    expect(driverOf(s, 'lok-01')).toBe('karl-wendt');
    expect(driverOf(startStation('falkenried', false), 'lok-01')).toBe(
      'otto-krueger',
    );
    announceTrainCall(s, 'rosenburg', s.consists[0], 'D 202', '', '');
    const call = validateSave(structuredClone(s)).events.at(-1)!.radio!;
    expect(call.from).toBe('Friedrich Lehmann · Fdl Rosenburg');
    for (const dialect of ['standard', 'falkenried'] as const) {
      const text = voiceText(call.line, call.speaker, dialect);
      expect(text).toContain('Rosenburg');
      expect(text).toContain('D 202');
      expect(text).not.toContain('Lindenau');
    }
  } finally {
    level.voices = voices;
  }
}, 30000);

it('meldet Wagen auf K3 für den zuständigen Betrieb auf K2 genau einmal', () => {
  const level = levelData('westhafen');
  const sites = level.sites;
  const s = startStation(level.id, false);
  const wagon = 'hafen-nm';
  assignLoad(s, wagon, 'k1', 'g4');
  const c = s.consists.find((c) => c.vehicleIds.includes(wagon))!;
  c.path = [{ edgeId: 'k3', direction: 1 }];
  c.head = s.network.edges.k3.geometry.length - 15;
  s.vehicles[wagon].load = 0;
  s.time = 6 * 3600;
  try {
    level.sites = sites.map((i) =>
      i.siding === 'k2' ? { ...i, reportShiftStart: true } : i,
    );
    const order = s.orders[0];
    s.orders = [{ ...order, vehicleId: wagon, site: 'k3', phase: 'pending' }];
    expect(waitingAtClose(s, 'k2')).toBe(1);
    const calls = () =>
      s.events.filter((e) => e.radio?.line?.id === 'shift-start');
    tickShiftVoices(s, 1);
    expect(calls()).toHaveLength(0);
    s.orders = [];
    tickShiftVoices(s, 1);
    s.time++;
    tickShiftVoices(s, 1);
    expect(calls()).toHaveLength(1);
    const call = calls()[0].radio!;
    expect(call.speaker).toBe('bruno-fast');
    expect(call.targets).toEqual([{ kind: 'industry', id: 'k2' }]);
    for (const dialect of ['standard', 'falkenried'] as const) {
      const text = voiceText(call.line, call.speaker, dialect);
      expect(text).toContain('Kohleverladung');
      expect(text).toContain('steht ein');
      expect(text).not.toContain('Sägewerk');
    }
  } finally {
    level.sites = sites;
  }
}, 30000);

it('besetzt Streckenzüge je Fahrt und behält die Stammbesetzung beim Rangieren', () => {
  const s = startStation('falkenried', false);
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  const drivers = new Set();
  for (const category of ['P', 'D', 'Dg', 'S'] as const) {
    for (let number = 1; number <= 48; number++) {
      const train = { category, number };
      const call = driverCall(s, { ...c, train });
      expect(call.speaker).toBe(driverOf(s, 'p8-01', train));
      drivers.add(call.speaker);
    }
  }
  expect(drivers).toEqual(new Set(levelData('falkenried').voices.relief));
  expect(driverOf(s, 't11-01')).toBe('max-hoffmann');
});
