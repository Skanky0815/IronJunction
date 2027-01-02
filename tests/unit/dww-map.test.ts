import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { switchLanternParts } from '../../src/rendering/switch-lantern-model';
import { createWorld } from '../../src/simulation/world';
import { westhafen } from '../../src/simulation/westhafen';
import { turnoutEquipmentAnchors } from '../../src/rendering/tracks/turnout-anchors';
import { mapTurnoutSleepers } from '../../src/rendering/tracks/map-turnout-sleepers';
import { HALF_GAUGE, SLIP } from '../../src/rendering/tracks/slip/slip-routes';
import { nearest, offsetSample, sample } from '../../src/simulation/geometry';
import {
  mapSlips,
  slipFootprint,
  slipToWorld,
} from '../../src/rendering/tracks/slip/slip-map-frame';
import {
  slipLanternPlacement,
  slipTongueOutlines,
} from '../../src/rendering/tracks/slip/slip-map-equipment';
import {
  edgeRails,
  networkRailParts,
} from '../../src/rendering/tracks/track3d/track3d-network';

const network = createWorld().network;
const dww = mapSlips(network).find((m) => !m.crossing)!;
const axis = (p: { x: number; y: number }) =>
  Math.min(
    ...[
      'bwLead',
      'dwwMid',
      'shed',
      'shedLead',
      'shedTwo',
      'coalLead',
      'coal',
    ].map((id) => {
      const g = network.edges[id].geometry,
        q = sample(g, nearest(g, p).distance);
      return Math.hypot(q.x - p.x, q.y - p.y);
    }),
  );

describe('Dreiwegweiche im Bw', () => {
  it('zeichnet W10 und W14 gemeinsam als Dreiwegweiche', () => {
    expect([dww.s1.id, dww.s2.id]).toEqual(['W10', 'W14']);
    expect(dww.model.variant).toBe('dww');
    expect(dww.s1.hand && dww.s2.hand).toBe(true);
  });

  it('legt alle Profile auf die Gleisachsen des Bw', () => {
    for (const profile of dww.model.profiles)
      for (const p of profile.outline.filter((_, i) => i % 10 === 0))
        expect(axis(slipToWorld(dww, p))).toBeLessThan(0.85);
  });

  it('ersetzt die Kantenschienen im Weichenbereich und zeichnet keine Einzelherzstücke', () => {
    expect(slipFootprint(network, 'dwwMid')).toEqual([
      [0, network.edges.dwwMid.geometry.length],
    ]);
    const ids = networkRailParts(network).map((p) => p.id);
    expect(ids).not.toContain('frog:W10');
    expect(ids).not.toContain('frog:W14');
    expect(ids.some((id) => id.startsWith('slip:dww:W10:profile'))).toBe(true);
  });

  it('stellt jede Hälfte für sich um und hält Laterne und Handhebel ortsfest', () => {
    for (const id of ['W10', 'W14']) {
      const sw = network.switches.find((x) => x.id === id)!,
        turned = {
          ...sw,
          active: sw.branches[sw.active === sw.branches[0] ? 1 : 0],
        };
      expect(slipTongueOutlines(network, sw, null).outlines).not.toEqual(
        slipTongueOutlines(network, turned, null).outlines,
      );
      expect(slipLanternPlacement(network, sw).ground).toEqual(
        slipLanternPlacement(network, turned).ground,
      );
    }
  });
});

it('führt W21 gerade bis zum Ende von Gleis 4 und rechts zur Kohle', () => {
  const { coalLead, smokebox, coal } = network.edges;
  const incoming = sample(coalLead.geometry, coalLead.geometry.length);
  const end = sample(smokebox.geometry, smokebox.geometry.length);
  expect(end.x).toBeCloseTo(
    incoming.x + smokebox.geometry.length * Math.cos(incoming.angle),
  );
  expect(end.y).toBeCloseTo(
    incoming.y + smokebox.geometry.length * Math.sin(incoming.angle),
  );
  expect(sample(coal.geometry, 15).angle).toBeGreaterThan(incoming.angle);
});

it('stellt die Handhebel auch bei gespiegelten Dreiwegeweichen außen neben die Laterne', () => {
  const n = westhafen().network;
  const forks = mapSlips(n).filter((m) => m.model.variant === 'dww');
  expect(new Set(forks.map((m) => m.mirror))).toEqual(new Set([-1, 1]));
  for (const m of forks) {
    for (const sw of [m.s1, m.s2]) {
      const p = slipLanternPlacement(n, sw);
      for (const t of [0, 0.5, 1]) {
        const parts = switchLanternParts(
          p.side,
          (t * p.side * Math.PI) / 2,
          p.yaw,
          p.handSide,
          'slip',
        );
        for (const anchor of ['handle', 'weight']) {
          const a = assemblyAnchor(parts, 'hand-switch-lever', anchor)!;
          const q = { x: p.ground.x + a.x, y: p.ground.y + a.y };
          const clearance = Math.min(
            ...Object.values(n.edges).map(
              (e) => nearest(e.geometry, q).separation,
            ),
          );
          expect(clearance, sw.id + ' ' + anchor).toBeGreaterThan(2.2);
        }
      }
    }
  }
});

it('hält die Schwellen und den Handhebel am Westhafener Kohleast frei', () => {
  const n = westhafen().network;
  const edge = n.edges.bwKohle;
  const [[, cut]] = slipFootprint(n, edge.id);
  const fork = n.switches.find((sw) => sw.nodeId === edge.to)!;
  const sleepers = mapTurnoutSleepers(n, fork);
  expect(sleepers[0].contacts[edge.id]).toBeGreaterThan(cut);
  expect(turnoutEquipmentAnchors(n, fork).handLever.y).toBeGreaterThan(
    n.nodes[fork.nodeId].point.y,
  );
});

it.each([
  ['bwz', 'A', 0],
  ['bwKohle', 'C1', 1],
] as const)(
  'schließt in Westhafen beide Schienenköpfe bei %s bündig an',
  (id, route, boundary) => {
    const n = westhafen().network;
    const entry = mapSlips(n).find((m) => m.s1.nodeId === 'bws')!;
    const edge = n.edges[id];
    const cut = slipFootprint(n, id)[0][boundary];
    const heads = edgeRails(n, edge).flatMap((part) =>
      part.shapes.flatMap((s) =>
        s.kind === 'surface' && s.detail === 0 ? s.points : [],
      ),
    );
    const rails = entry.model.profiles
      .filter((p) => p.kind === 'rail' && p.route === route)
      .flatMap((p) => p.outline.map((q) => slipToWorld(entry, q)));
    for (const side of [-1, 1]) {
      for (const offset of [HALF_GAUGE, HALF_GAUGE + SLIP.head]) {
        const joint = offsetSample(edge.geometry, cut, side * offset);
        const meets = (p: { x: number; y: number }) =>
          Math.hypot(p.x - joint.x, p.y - joint.y) < 0.001;
        expect(heads.some(meets)).toBe(true);
        expect(rails.some(meets)).toBe(true);
      }
    }
  },
);
