import { describe, expect, it } from 'vitest';
import {
  turnoutDriveSide,
  turnoutEquipmentAnchors,
} from '../../src/rendering/tracks/turnout-anchors';
import {
  equipmentNameplates,
  LOADING_PLATE_OFFSET,
} from '../../src/rendering/equipment-nameplates';
import { createWorld } from '../../src/simulation/world';
import { sample } from '../../src/simulation/geometry';
import { loadingZone } from '../../src/simulation/loading-zones';
import { quarrySite } from '../../src/simulation/quarry-site';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  ZONE_MARKER_OFFSET,
  ZONE_MARKER_SPACING,
  zoneMarkerDistances,
  zoneMarkerPlacements,
} from '../../src/rendering/zone-markers';
import {
  ZONE_STONE,
  zoneEdgeMarkParts,
  zoneMarkerParts,
} from '../../src/rendering/zone-marker-model';
import { falkenriedLoading } from '../../src/levels/loading';

const network = createWorld().network;
const marks = zoneMarkerPlacements(network);
const bySite = (site: string) => marks.filter((m) => m.site === site);

describe('zone marker distances', () => {
  it('sets a stone every 10 m and one at each end', () => {
    expect(zoneMarkerDistances(100, 130, 'stones')).toEqual([
      100, 110, 120, 130,
    ]);
    expect(zoneMarkerDistances(100, 125, 'stones')).toEqual([
      100, 110, 120, 125,
    ]);
  });

  it('does not crowd the end stone', () => {
    expect(zoneMarkerDistances(100, 120.5, 'stones')).toEqual([
      100, 110, 120.5,
    ]);
  });

  it('marks only the ends for built edges and nothing when switched off', () => {
    expect(zoneMarkerDistances(10, 40, 'ends')).toEqual([10, 40]);
    expect(zoneMarkerDistances(10, 40, 'edge')).toEqual([10.1, 39.9]);
    expect(zoneMarkerDistances(10, 40, 'none')).toEqual([]);
  });
});

describe('zone markers in Falkenried', () => {
  it('follows every single loading zone', () => {
    for (const site of ['saw', 'sawLogs'] as const) {
      const zone = loadingZone(network, site),
        own = bySite(site).filter((m) => m.style === 'stones');
      expect(own[0].distance).toBe(zone.low);
      expect(own.at(-1)!.distance).toBe(zone.high);
      expect(own.length).toBe(
        Math.ceil((zone.high - zone.low - 1) / ZONE_MARKER_SPACING) + 1,
      );
    }
    expect(bySite('mine')).toHaveLength(2);
    expect(bySite('goodsShed')).toHaveLength(2);
    expect(bySite('coal')).toHaveLength(2);
  });

  it('stands on the service side at a fixed distance from the track', () => {
    for (const m of marks) {
      const zone = loadingZone(network, m.site),
        p = sample(network.edges[m.site].geometry, m.distance),
        normal = { x: -Math.sin(p.angle), y: Math.cos(p.angle) },
        across = (m.x - p.x) * normal.x + (m.y - p.y) * normal.y,
        offset =
          m.style === 'edge'
            ? falkenriedLoading[m.site]!.ramp!.offset
            : m.site === 'mine'
              ? 3.3
              : ZONE_MARKER_OFFSET;
      expect(Math.sign(across)).toBe(zone.side || 1);
      expect(Math.abs(across)).toBeCloseTo(offset, 6);
    }
  });

  it('can switch a zone to other markers without touching the rest', () => {
    const changed = zoneMarkerPlacements(network, { saw: 'none' });
    expect(changed.some((m) => m.site === 'saw')).toBe(false);
    expect(changed.filter((m) => m.site === 'sawLogs')).toHaveLength(
      bySite('sawLogs').length,
    );
  });
});

describe('zone marker models', () => {
  const extent = (parts: ReturnType<typeof zoneMarkerParts>) => {
    const points = assemblyFaces(parts).flatMap((f) => f.points);
    return {
      top: Math.max(...points.map((p) => p.z)),
      bottom: Math.min(...points.map((p) => p.z)),
      colors: new Set(assemblyFaces(parts).map((f) => f.color)),
    };
  };

  it('is a low stone with a white top', () => {
    const stone = extent(zoneMarkerParts(0.4));
    expect(stone.top).toBeLessThan(0.25);
    expect(stone.bottom).toBeLessThan(0);
    expect(stone.colors.has(ZONE_STONE.white)).toBe(true);
  });

  it('paints the ramp edge up to the ramp top', () => {
    const mark = extent(zoneEdgeMarkParts(0, 1.1));
    expect(mark.bottom).toBeCloseTo(0, 6);
    expect(mark.top).toBeCloseTo(1.112, 3);
  });
});

describe('shortened zones', () => {
  it('separates the timber crane from incoming goods', () => {
    const length = network.edges.saw.geometry.length;
    expect(loadingZone(network, 'saw')).toMatchObject({
      low: length - 80,
      high: length - 37,
    });
    const crane = loadingZone(network, 'saw', 'Schnittholz');
    expect(
      bySite('saw')
        .filter((m) => m.style === 'ends')
        .map((m) => m.distance),
    ).toEqual([crane.low, crane.high]);
    expect(crane).toMatchObject({ low: length - 120, high: length - 100 });
  });

  it('limits the quarry zone to the chute', () => {
    const zone = loadingZone(network, 'mine'),
      chute = quarrySite(network).distance;
    expect(zone.low).toBe(chute - 7);
    expect(zone.high).toBe(chute + 7);
  });
});

describe('loading plates', () => {
  it('stand on the service side in the middle of each zone', () => {
    for (const plate of equipmentNameplates(network).filter(
      (p) => p.kind === 'loading',
    )) {
      const [site, role] = plate.id.split(':'),
        zone = loadingZone(
          network,
          site,
          role === 'boards' ? 'Schnittholz' : undefined,
        ),
        p = sample(network.edges[site].geometry, (zone.low + zone.high) / 2),
        across =
          (plate.anchor.x - p.x) * -Math.sin(p.angle) +
          (plate.anchor.y - p.y) * Math.cos(p.angle);
      expect(across).toBeCloseTo((zone.side || 0) * LOADING_PLATE_OFFSET, 6);
    }
  });
});

describe('switch plates', () => {
  it('stand at the point motor of every driven switch', () => {
    const plates = equipmentNameplates(network).filter(
      (p) => p.kind === 'switch',
    );
    for (const sw of network.switches.filter((sw) => !sw.hand)) {
      const drive = turnoutEquipmentAnchors(
          network,
          sw,
          turnoutDriveSide(network, sw),
        ).drive,
        plate = plates.find((p) => p.id === sw.id)!;
      expect(plate.anchor.x).toBeCloseTo(drive.x, 6);
      expect(plate.anchor.y).toBeCloseTo(drive.y, 6);
    }
  });
});
