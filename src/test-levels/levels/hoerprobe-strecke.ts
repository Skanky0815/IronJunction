import { EAST_ARCH, BRIDGE_HALF } from '../../levels/westhafen/landmarks';
import { applyCommand } from '../../simulation/engine';
import { signalScene } from '../kit-signals';
import type { TestLevel } from '../kit';
import { level as westhafen } from './westhafen-personenbahnhof';

function handSwitch() {
  const { s } = signalScene(1);
  s.network.switches[0].hand = true;
  s.network.interlockings = [];
  s.network.signals = [];
  s.consists = [];
  s.vehicles = {};
  return s;
}

function station(kind: string) {
  if (kind === 'handweiche') return handSwitch();
  const { s, c, side, track, stem } = signalScene(1);
  s.interlockingMode = 'automatic';
  for (const signal of s.network.signals) signal.enabled = true;
  c.head = kind === 'herzstueck' ? 192 : 107;
  c.movementMode = 'train';
  c.journey = { edgeId: kind === 'weiche' ? side : track, distance: 160 };
  if (kind === 'schranke')
    s.network.isolatedRoads = {
      routes: [
        {
          points: [
            { x: 155, y: -90 },
            { x: 155, y: 90 },
          ],
          width: 7,
          crossings: [{ segment: 0, tracks: [stem] }],
        },
      ],
    };
  if (kind === 'herzstueck') {
    applyCommand(s, { type: 'driveTo', consistId: c.id, ...c.journey }, true);
    if (c.target !== null) c.speed = 5;
  }
  return s;
}

function bridge() {
  const s = westhafen.build();
  s.interlockingMode = 'automatic';
  const c = s.consists[0];
  const edgeId = 'p1o2';
  const edge = s.network.edges[edgeId];
  const center = EAST_ARCH.x - s.network.nodes[edge.from].point.x;
  c.path = [{ edgeId, direction: 1 }];
  c.head = center - BRIDGE_HALF - 18;
  c.movementMode = 'train';
  applyCommand(
    s,
    {
      type: 'driveTo',
      consistId: c.id,
      edgeId,
      distance: edge.geometry.length - 12,
    },
    true,
  );
  if (c.target !== null) c.speed = 11;
  return s;
}

export function levels(): TestLevel[] {
  return [
    ['handweiche', 'Handweiche · Stellgewicht'],
    ['weiche', 'Weichenzungen, Drahtzug und Formsignal'],
    ['schranke', 'Schrankenantrieb und Glocke'],
    ['herzstueck', 'T 3 am Herzstück'],
    ['bruecke', 'Personenzug auf der Stahlbrücke in Westhafen'],
  ].map(([id, kind]) => ({
    id: 'hoerprobe-strecke-' + id,
    title: { name: 'Hörprobe', kind },
    build() {
      const s = id === 'bruecke' ? bridge() : station(id);
      s.paused = true;
      s.speed = 1;
      return s;
    },
  }));
}
