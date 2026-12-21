import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import {
  connectedSandTower,
  sandSites,
  sandSite,
} from '../../src/simulation/sand-service';
import { waterCraneGoal } from '../../src/simulation/water-crane-goal';
import {
  slagPitGoal,
  slagPitSpans,
  overSlagPit,
} from '../../src/simulation/slag-pit';
import { smokeboxSpans } from '../../src/simulation/service-spans';
import { serviceStepFor } from '../../src/simulation/service-sites';
import { serviceCommand } from '../../src/simulation/shunting-service';
import { validateSave } from '../../src/persistence/save';
import { pitHit, slagPitSite } from '../../src/rendering/slag-pit-site';
import { workshopSite, stageHit } from '../../src/rendering/workshop-site';
import { sandHit } from '../../src/rendering/world-view-sand';
import { YARD_TOP } from '../../src/rendering/terrain/yard-plateaus';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import {
  point,
  project,
  transform,
} from '../../src/rendering/modular/assembly';

it.each([
  ['kleinwalde', 0, 0],
  ['falkenried', 1, 1],
  ['westhafen', 1, 0],
] as const)(
  'liest Sand und Reinigung in %s auch nach dem Laden',
  (id, sand, cleaning) => {
    const s = startStation(id, false);
    for (const n of [s.network, validateSave(s).network]) {
      expect(sandSites(n)).toHaveLength(sand);
      expect(slagPitSpans(n)).toHaveLength(cleaning);
      expect(smokeboxSpans(n)).toHaveLength(cleaning);
    }
  },
  30000,
);

it('unterscheidet zwei Sandtürme auf einem Gleis und getrennte Reinigungsplätze in erhöhter Lage', () => {
  const level = levelData('falkenried'),
    { map } = level,
    s = startStation('falkenried', false),
    original = s.network,
    saw = original.edges.saw;
  const marker = original.stopMarkers.find((x) => x.id === 'H-Bw4')!;
  s.network = {
    ...original,
    edges: {
      ...original.edges,
      saw: { ...saw, geometry: { ...saw.geometry, profile: [[0, 6]] } },
    },
    stopMarkers: [
      ...original.stopMarkers,
      {
        ...marker,
        id: 'Test',
        position: {
          ...marker.position,
          edgeId: 'saw',
          distance: saw.geometry.length - 12,
        },
      },
    ],
  };
  const n = s.network,
    c = s.consists[0],
    id = c.vehicleIds[0],
    v = s.vehicles[id];
  try {
    level.map = {
      ...map,
      cranes: [
        ...(map.cranes ?? []),
        {
          id: 'east',
          kind: 'sand',
          industry: 'bw',
          track: 'shed',
          offset: 52,
          fromEnd: true,
          label: 'Ost',
        },
      ],
      cleaning: [
        ...(map.cleaning ?? []),
        { kind: 'deslag', track: 'saw', label: 'Nord', offset: 32 },
        {
          kind: 'smokebox',
          track: 'saw',
          label: 'Nord',
          offset: 0,
          length: 28,
          stop: 'Test',
        },
      ],
    };
    expect(sandSite(n)).toBeNull();
    const tower = sandSite(n, 'east')!;
    expect(
      sandHit(
        n,
        project(point(tower.ground.x, tower.ground.y, tower.z + YARD_TOP)),
        16,
      )?.id,
    ).toBe('east');
    c.path = [{ edgeId: 'shed', direction: 1 }];
    c.head = tower.distance - 15;
    v.sand = 0;
    c.head = waterCraneGoal(s, id, 'east', 'sand')!.distance;
    expect(connectedSandTower(s, id)?.site.id).toBe('east');
    expect(slagPitGoal(n, v.length, 1)).toBeNull();
    const pit = slagPitSite(n, 'saw')!;
    expect(pit.z).toBe(6);
    expect(
      pitHit(n, project(point(pit.x, pit.y, pit.z + RAIL_LEVEL - 0.12)))
        ?.edgeId,
    ).toBe('saw');
    const step = serviceStepFor(n, 'deslag', 'saw')!;
    expect(serviceCommand(step, id)).toEqual({
      type: 'driveToSlagPit',
      vehicleId: id,
      edgeId: 'saw',
    });
    c.path = [{ edgeId: 'saw', direction: 1 }];
    c.head = slagPitGoal(n, v.length, 1, 'saw')!.distance;
    expect(overSlagPit(s, c, 'saw')).toBe(true);
    expect(overSlagPit(s, c, 'smokebox')).toBe(false);
    const stage = workshopSite(n, 'saw')!;
    expect(
      stageHit(
        s,
        project(
          transform(point(1.12, -0.22, 0.6), stage.position, stage.angle),
        ),
        16,
      )?.edgeId,
    ).toBe('saw');
    level.map = {
      ...level.map,
      cleaning: level.map.cleaning?.filter((p) => p.kind === 'deslag'),
    };
    expect(workshopSite(n, 'saw')).toBeNull();
    expect(slagPitSite(n, 'saw')).toEqual(pit);
  } finally {
    level.map = map;
  }
}, 30000);
