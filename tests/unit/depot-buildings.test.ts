import { objectSite } from '../../src/rendering/object-placement';
import { describe, expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import { createWorld } from '../../src/simulation/world';
import { sample } from '../../src/simulation/geometry';
import { vehiclePoses } from '../../src/simulation/track';
import { waterCraneSites } from '../../src/simulation/water-cranes';
import { coalCraneSites } from '../../src/simulation/coal-sites';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  engineShedSite,
  insideEngineShed,
} from '../../src/rendering/depot-sites';
import {
  isShedRoof,
  placedEngineShedParts,
} from '../../src/rendering/engine-shed-model';
import { placedWaterTowerParts } from '../../src/rendering/water-tower-model';
import { SHED_ANNEX } from '../../src/rendering/engine-shed-annex-layout';
import { stopMarkerPlacement } from '../../src/rendering/stop-markers';
import { ENGINE_SHED } from '../../src/rendering/engine-shed-layout';

const network = createWorld().network;
const shed = network.edges.shed.geometry;
const ENGINE_SHED_SITE = engineShedSite(network)!;
const WATER_TOWER_SITE = objectSite(network, 'waterTower')!;

describe('Lokschuppen im Bw', () => {
  it('setzt den Prellbock des nördlichen Abstellgleises 10 Meter vor die Anbauwand', () => {
    const marker = network.stopMarkers.find((m) => m.id === 'Sh-standby')!;
    const { ground } = stopMarkerPlacement(network, marker);
    const wall = ENGINE_SHED_SITE.x + SHED_ANNEX.to;
    expect(ground.x - wall).toBeCloseTo(10);
    expect(network.nodes.standby.point.x).toBeGreaterThan(wall);
  });

  it('überdeckt beide Gleisenden und öffnet je ein Tor zum Vorfeld', () => {
    const parts = placedEngineShedParts('complete');
    const gate = assemblyAnchor(parts, 'engine-shed', 'gate')!;
    const ends = ['shedTwo', 'shed'].map((id) => {
      const g = network.edges[id].geometry;
      return sample(g, g.length);
    });
    for (const end of ends) {
      expect(insideEngineShed(end, ENGINE_SHED_SITE)).toBe(true);
      expect(ENGINE_SHED_SITE.x + gate.x).toBeGreaterThan(end.x);
    }
    expect(ends.map((e) => e.y - ENGINE_SHED_SITE.y)).toEqual(
      ENGINE_SHED.gates.map((o) => expect.closeTo(o, 2)),
    );
  });

  it('nimmt die geparkte Rangierlok auf und lässt Wasserkran und Bekohlung frei', () => {
    const s = createGame();
    const pose = vehiclePoses(s).find(
      (p) => p.id === s.consists[0].vehicleIds[0],
    )!;
    expect(insideEngineShed(pose, ENGINE_SHED_SITE)).toBe(true);
    for (const site of [
      ...waterCraneSites(network),
      ...coalCraneSites(network),
    ])
      if (site.edgeId === 'shed')
        expect(insideEngineShed(site.track, ENGINE_SHED_SITE)).toBe(false);
  });

  it('blendet Dach, Giebel und Rauchabzug gemeinsam aus und behält den Anbau', () => {
    const parts = placedEngineShedParts('complete');
    const roof = parts.filter(isShedRoof).map((p) => p.id);
    expect(roof).toContain('engine-shed:roof');
    expect(roof).toContain('engine-shed:roof-lantern');
    expect(roof.filter((id) => id.includes('roof-gable'))).toHaveLength(2);
    expect(roof.some((id) => id.includes('annex'))).toBe(false);
    expect(placedEngineShedParts('open').some(isShedRoof)).toBe(false);
  });

  it('hält das Tor maßhaltig frei', () => {
    const faces = assemblyFaces(
      placedEngineShedParts('complete').filter((p) => p.id.endsWith(':walls')),
    );
    const blocking = faces.filter((f) =>
      f.points.some(
        (p) =>
          p.x > ENGINE_SHED.length / 2 - 0.5 &&
          ENGINE_SHED.gates.some(
            (o) => Math.abs(p.y - o) < ENGINE_SHED.gateWidth / 2 - 0.01,
          ) &&
          p.z < ENGINE_SHED.gateHeight - 0.1,
      ),
    );
    expect(blocking).toEqual([]);
  });
});

describe('Wasserturm im Bw', () => {
  it('steht neben dem Schuppengleis und hat Stufen bis zur Tür', () => {
    const parts = placedWaterTowerParts('complete');
    const points = assemblyFaces(parts).flatMap((f) => f.points);
    const reach = Math.max(...points.map((p) => Math.hypot(p.x, p.y)));
    const track = sample(shed, shed.length - 60);
    expect(Math.abs(track.y - WATER_TOWER_SITE.y) - reach).toBeGreaterThan(3);
    const door = assemblyAnchor(parts, 'water-tower', 'door')!;
    const steps = assemblyFaces(
      parts.filter((p) => p.id === 'water-tower:shaft:2'),
    )
      .flatMap((f) => f.points)
      .filter((p) => Math.abs(p.x) < 0.8 && p.y > door.y - 0.4);
    expect(Math.max(...steps.map((p) => p.z))).toBeGreaterThan(0.65);
    expect(Math.max(...points.map((p) => p.z))).toBeGreaterThan(19);
  });
});
