import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { vehiclePoses } from '../../src/simulation/track';
import { loadingZone } from '../../src/simulation/loading-zones';
import { equipmentNameplates } from '../../src/rendering/equipment-nameplates';
import { zoneMarkerPlacements } from '../../src/rendering/zone-markers';
import {
  workOrders,
  workerSpot,
} from '../../src/rendering/world-view-unload-workers';
import { unloading } from '../../src/test-levels/levels/e2e-kleinwalde-laden';
import { RAIL_LEVEL } from '../../src/rendering/track-style';

it.each(stationKeys)(
  'zeigt nur die örtlichen Ladegleise in %s',
  (id) => {
    const { network } = startStation(id, false);
    const sections = Object.entries(levelData(id).loading);
    const markers = zoneMarkerPlacements(network);
    const plates = equipmentNameplates(network).filter(
      (p) => p.kind === 'loading',
    );
    expect(plates.map((p) => [p.id, p.text])).toEqual(
      sections
        .filter(([, s]) => s.plate)
        .flatMap(([key, s]) =>
          s.boardCrane
            ? [
                [key, s.plate],
                [key + ':boards', s.boardCrane.plate],
              ]
            : [[key, s.plate]],
        ),
    );
    expect(new Set(markers.map((m) => m.site))).toEqual(
      new Set(
        sections.filter(([, s]) => s.marker !== 'none').map(([key]) => key),
      ),
    );
    for (const m of markers)
      expect(m.side).toBe(loadingZone(network, m.site).side || 1);
  },
  30000,
);

it('setzt Kolonne, Rampenmarkierung und Beschriftung auf die örtliche Höhe', () => {
  const s = unloading();
  const n = s.network;
  const g = n.edges.kwRamp.geometry;
  n.edges.kwRamp = {
    ...n.edges.kwRamp,
    geometry: {
      ...g,
      profile: [
        [0, 6],
        [g.length, 6],
      ],
    },
  };
  const o = s.orders.find((o) => o.site === 'kwRamp')!;
  const pose = vehiclePoses(s).find((p) => p.id === o.vehicleId)!;
  const mark = zoneMarkerPlacements(n).find((m) => m.site === 'kwRamp')!;
  expect(mark.style).toBe('edge');
  expect(mark.base + mark.height).toBeCloseTo(6 + RAIL_LEVEL + 1.1);
  expect(workerSpot(s, o, pose, false)?.z).toBeCloseTo(mark.base + mark.height);
  expect(
    equipmentNameplates(n).find(
      (p) => p.kind === 'loading' && p.id === 'kwRamp',
    )?.anchor.z,
  ).toBeCloseTo(6 + RAIL_LEVEL);
});

it('übernimmt Schilder, Markierungen und Ladekolonnen je Abschnitt', () => {
  const s = unloading();
  const level = levelData('kleinwalde');
  const loading = level.loading;
  const o = s.orders.find((o) => o.site === 'kwRamp')!;
  const poses = new Map(vehiclePoses(s).map((p) => [p.id, p]));
  s.orders = [{ ...o, phase: 'working', operation: 'load' }];
  expect(workOrders(s, poses)).toHaveLength(1);
  try {
    level.loading = {
      ...loading,
      kwRamp: {
        ...loading.kwRamp!,
        plate: 'Neue Rampe',
        marker: 'none',
        loadingCrew: false,
      },
    };
    expect(workOrders(s, poses)).toHaveLength(0);
    expect(
      zoneMarkerPlacements(s.network).some((m) => m.site === 'kwRamp'),
    ).toBe(false);
    expect(
      equipmentNameplates(s.network).some((p) => p.text === 'Neue Rampe'),
    ).toBe(true);
  } finally {
    level.loading = loading;
  }
});

it('orientiert die Kolonne auf K3 an dessen Gleisseite bei Auftrag für K2', () => {
  const s = startStation('westhafen', false);
  const pose = { ...vehiclePoses(s)[0], edgeId: 'k3', distance: 30 };
  const order = {
    ...unloading().orders[0],
    site: 'k2' as const,
    commodity: 'Kohle' as const,
  };
  expect(workerSpot(s, order, pose)?.side).toBe(-1);
  expect(workerSpot(s, { ...order, site: 'k3' }, pose)?.side).toBe(-1);
  expect(workerSpot(s, { ...order, site: 'g4' }, pose)).toBeNull();
}, 30000);
