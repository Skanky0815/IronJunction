import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { stationKeys } from '../../src/shared/district';
import { freightNeighbours } from '../../src/simulation/level-freight';
import {
  neighbourStations,
  consistsAt,
} from '../../src/simulation/neighbour-stock';
import { operatingRuns } from '../../src/simulation/operating-runs';
import { levelData } from '../../src/levels/catalog';
import {
  neighbourPortal,
  requireNeighbourPortal,
} from '../../src/simulation/neighbour-connection';
import { directionOf } from '../../src/simulation/transfer-depart';
import { transferBrakeRule } from '../../src/simulation/transfer-formation';
import { freightPhase } from '../../src/simulation/freight-phases';
import { requestNeighbourWagons } from '../../src/simulation/neighbour-wagon-requests';
import { requestStockTransfer } from '../../src/simulation/neighbour-stock-dispatch';
import { validateSave } from '../../src/persistence/save';

it.each(stationKeys)(
  'trennt Streckendienste und verfügbaren Bestand in %s',
  (id) => {
    const s = startStation(id);
    const runs = operatingRuns(s).map((t) => t.consistId);
    for (const n of neighbourStations(s.network)) {
      const parked = consistsAt(s, n.id);
      expect(parked.some((c) => runs.includes(c.id))).toBe(false);
      for (const running of ['inbound', 'outbound'] as const) {
        const links = levelData(id).links.connections.filter(
          (c) =>
            c.neighbour === n.id &&
            (!c.line.running || c.line.running === running),
        );
        const link =
          links.find((c) => c.services?.includes('freight')) ??
          links.find((c) => !c.services);
        expect(neighbourPortal(s.network, n.id, running)?.lineId).toBe(
          link?.line.id,
        );
      }
    }
    expect(freightNeighbours(s)).toEqual(
      id === 'falkenried' ? ['westhafen', 'lindenau'] : [],
    );
  },
  30000,
);

it('wählt Einfahrt und Ausfahrt unabhängig von der Portalreihenfolge', () => {
  const s = startStation('westhafen');
  s.network.portals.reverse();
  for (const [id, side] of [
    ['grossstadt', 'west'],
    ['rosenburg', 'east'],
  ] as const) {
    const entry = requireNeighbourPortal(s.network, id, 'inbound');
    const exit = requireNeighbourPortal(s.network, id, 'outbound');
    expect(entry.id).toBe(side + '-in');
    expect(exit.id).toBe(side + '-out');
    expect(directionOf(s, exit.id)).toBe(side);
    s.network.lines.find((l) => l.id === entry.lineId)!.freightBraking = {
      speedKmh: 25,
      gradientPermille: 4,
    };
    s.network.lines.find((l) => l.id === exit.lineId)!.freightBraking = {
      speedKmh: 30,
      gradientPermille: 2,
    };
    expect(transferBrakeRule(s, id, 'inbound').speedKmh).toBe(25);
    expect(transferBrakeRule(s, id, 'outbound').speedKmh).toBe(30);
  }
}, 30000);

it('nennt bei der Rückfahrt den tatsächlichen Nachbarn', () => {
  const s = startStation('falkenried', false);
  s.time = 36000;
  requestStockTransfer(s, 'westhafen', ['reserve-westhafen-60202']);
  expect(s.freight?.collectionOrigin).toBe('westhafen');
  freightPhase(s, 'pwLeaving');
  expect(s.events.at(-1)?.message).toContain('nach Westhafen');
  freightPhase(s, 'departing');
  expect(s.events.at(-1)?.message).toContain('nach Westhafen');
}, 30000);

it('unterscheidet einen erreichbaren Nachbarn von einer bestellbaren Übergabe', () => {
  const s = startStation('westhafen');
  const need = {
    count: 1,
    classKey: 'g',
    commodity: null,
    destination: null,
    loaded: false,
  };
  expect(() => requestNeighbourWagons(s, 'falkenried', need)).toThrow();
  expect(s.transfers.wagonRequests).toEqual([]);
  s.transfers.wagonRequests.push({
    id: 'fremd',
    neighbourId: 'falkenried',
    need,
  });
  expect(() => validateSave(s)).toThrow();
}, 30000);
