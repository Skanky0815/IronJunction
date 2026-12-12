import { describe, expect, it } from 'vitest';
import { arrivedNow } from '../helpers/line-arrival';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { requestFreight, tickFreight } from '../../src/simulation/freight';
import {
  stationArrival,
  stationOf,
} from '../../src/simulation/station-arrival';
import { applyCommand } from '../../src/simulation/engine';
import { prepareRoute } from '../../src/simulation/engine-route-commands';
import { stationHalt } from '../../src/simulation/station-arrival';
import type { GameState } from '../../src/shared/types';

function arriving() {
  const s = loadingWorld();
  for (const transport of s.economy.transports)
    if (transport.assigned === 0)
      applyCommand(s, { type: 'cancelTransport', transportId: transport.id });
  applyCommand(s, { type: 'buyVehicle', model: 'G · Gedeckter Verbandswagen' });
  s.interlockingMode = 'automatic';
  requestFreight(s);
  return s;
}

function destination(s: GameState) {
  const c = s.consists.find((c) => c.id === s.freight!.consistId)!;
  return stationArrival(s, c, stationOf(s.network, s.freight!.stationId))
    ?.position.edgeId;
}

describe('Bahnhofsbezogene Einfahrt', () => {
  it('wählt automatisch ein freies geeignetes Gleis und wartet bei vollem Bahnhof', () => {
    const s = arriving();
    expect(destination(s)).toBe('g4');
    s.consists.push({
      ...s.consists[1],
      id: 'occupied',
      path: [{ edgeId: 'g4', direction: 1 }],
    });
    expect(destination(s)).toBeUndefined();
    s.consists = s.consists.filter((c) => c.id !== 'c2');
    expect(destination(s)).toBe('g2');
  });

  it('hält die automatische Übergabe außerhalb der Strecke bis ein geeignetes Gleis frei ist', () => {
    const s = arriving();
    arrivedNow(s, 'freight');
    const c = s.consists.find((c) => c.id === s.freight!.consistId)!;
    const blocker = {
      ...s.consists[1],
      id: 'occupied',
      path: [{ edgeId: 'g4', direction: 1 as const }],
    };
    s.consists.push(blocker);
    tickFreight(s, 2);
    expect(c.offstage).toBe('east');
    expect(s.freight!.phase).toBe('scheduled');
    expect(s.freight!.waitReason).toContain('Bahnhofsgleis');
    s.consists = s.consists.filter((other) => other !== blocker);
    tickFreight(s, 2);
    expect(c.offstage).toBeUndefined();
    expect(s.freight!.phase).not.toBe('scheduled');
  });

  it('übernimmt manuell die vorbereitete Einfahrt statt eines festgelegten Zustellgleises', () => {
    const s = arriving();
    const stop = stationHalt(s.network, 'g3', -1);
    prepareRoute(s, { type: 'prepareRoute', signalId: 'N', ...stop });
    const c = s.consists.find((c) => c.id === s.freight!.consistId)!;
    const signal = s.network.signals.find((sig) => sig.id === 'N')!;
    c.path = [
      { edgeId: signal.position.edgeId, direction: signal.position.direction },
    ];
    c.head =
      signal.position.direction === 1
        ? signal.position.distance - 10
        : s.network.edges[signal.position.edgeId].geometry.length -
          signal.position.distance -
          10;
    delete c.offstage;
    s.interlockingMode = 'manual';
    expect(destination(s)).toBe('g3');
    s.preparedRoutes = [];
    expect(destination(s)).toBeUndefined();
  });

  it('berücksichtigt gesperrte Zielgleise und die Nutzlänge des vollständigen Zuges', () => {
    const s = arriving();
    prepareRoute(s, {
      type: 'prepareRoute',
      signalId: 'N',
      ...stationHalt(s.network, 'g4', -1),
    });
    expect(destination(s)).toBeUndefined();
    s.preparedRoutes = [];
    const c = s.consists.find((c) => c.id === s.freight!.consistId)!;
    s.vehicles[c.vehicleIds[0]].length = 1000;
    expect(destination(s)).toBeUndefined();
  });

  it('funktioniert ohne bekannte Bahnhofsnamen, Gleis- oder Signal-IDs und erzeugt keine Marker', () => {
    const s = arriving();
    const markers = structuredClone(s.network.stopMarkers);
    let encoded = JSON.stringify(s);
    for (const [from, to] of [
      ['g2', 'gleis-a'],
      ['g3', 'gleis-b'],
      ['g4', 'gleis-c'],
      ['falkenried', 'anderer-bahnhof'],
      ['N', 'Ein-17'],
    ])
      encoded = encoded.replaceAll(JSON.stringify(from), JSON.stringify(to));
    const renamed = JSON.parse(encoded) as GameState;
    expect(destination(renamed)).toBe('gleis-c');
    expect(renamed.freight!.stationId).toBe('anderer-bahnhof');
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
    expect(s.network.stopMarkers).toEqual(markers);
  });
});
