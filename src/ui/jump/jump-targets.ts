import { waterCraneSites } from '../../simulation/water-cranes';
import type { Network, Point } from '../../shared/types';
import { quayWorld } from '../../rendering/harbour-quay-model';
import { sample } from '../../simulation/geometry';
import { industryFocusPoint } from '../../rendering/industry-focus';
import { interlockingBuildingPlacement } from '../../rendering/interlocking-building-placement';
import {
  WEST_TRUSS,
  EAST_ARCH,
  northQuayPoint,
  westhafenQuayFocus,
  westhafenScenery,
  ROAD_PORTAL,
  WESTHAFEN_YARD,
} from '../../rendering/westhafen-sites';
import type { IndustryId } from '../../shared/types';

export type JumpTarget = { id: string; label: string; key?: string };

export const JUMP_TARGETS: JumpTarget[] = [
  { id: 'station', label: 'Bahnhof', key: '1' },
  { id: 'Fw', label: 'Stellwerk Fw', key: '2' },
  { id: 'Fo', label: 'Stellwerk Fo', key: '3' },
  { id: 'bw', label: 'Bw', key: '4' },
  { id: 'Bkw', label: 'Blockstelle Bkw', key: '5' },
  { id: 'Bk', label: 'Blockstelle Bk', key: '6' },
  { id: 'saw', label: 'Sägewerk', key: '7' },
  { id: 'mine', label: 'Schotterwerk', key: '8' },
  { id: 'goodsShed', label: 'Güterschuppen', key: '9' },
  { id: 'westhafen-square', label: 'Vorplatz' },
  { id: 'westhafen-market', label: 'Markt' },
  { id: 'westhafen-post', label: 'Bahnpost' },
  { id: 'westhafen-city', label: 'Stadt' },
  { id: 'westhafen-gardens', label: 'Kleingärten' },
  { id: 'westhafen-east', label: 'Ostkopf' },
  { id: 'westhafen-water', label: 'Wasserkran' },
  { id: 'westhafen-y', label: 'Y-Weiche' },
  { id: 'westhafen-west', label: 'Westkopf' },
  { id: 'Aw', label: 'Stellwerk Aw' },
  { id: 'Ao', label: 'Stellwerk Ao' },
  { id: 'westhafen-sand', label: 'Gw2' },
  { id: 'westhafen-east-line', label: 'Oststrecke' },
  { id: 'westhafen-west-line', label: 'Weststrecke' },
  { id: 'westhafen-truss', label: 'Westbrücke' },
  { id: 'westhafen-ramps', label: 'Ostrampen' },
  { id: 'westhafen-arch', label: 'Stahlbogen' },
  { id: 'westhafen-cleaning', label: 'Wagenreinigung' },
  { id: 'westhafen-step', label: 'Steg' },
  { id: 'westhafen-hall', label: 'Halle' },

  { id: 'westhafen-coal', label: 'Kohlekai' },
  { id: 'westhafen-westbank', label: 'Westufer' },
  { id: 'westhafen-eastbank', label: 'Ostufer' },
  { id: 'westhafen-mill', label: 'Speicherkai' },
  { id: 'westhafen-ship', label: 'Dampfer' },
  { id: 'westhafen-quay', label: 'Kai' },
  { id: 'westhafen-district', label: 'Hafenviertel' },
  { id: 'westhafen-herd', label: 'Weiden' },
  { id: 'westhafen-farm', label: 'Bauernhof' },
  { id: 'westhafen-fields', label: 'Uferfelder' },
  { id: 'westhafen-port-road', label: 'Hafenstraße' },
  { id: 'westhafen-yard', label: 'Ladehof' },
  { id: 'westhafen-access', label: 'Zufahrt' },
  { id: 'westhafen-road', label: 'Durchlass' },
];

const STATION_SCALE = 2.5;
const PLACE_SCALE = 6;

function stationPoint(network: Network): Point | null {
  const ids = network.stations?.[0]?.trackIds ?? [];
  const ends = ids
    .filter((id) => network.edges[id])
    .flatMap((id) => {
      const g = network.edges[id].geometry;
      return [sample(g, 0), sample(g, g.length)];
    });
  if (!ends.length) return null;
  const xs = ends.map((p) => p.x),
    ys = ends.map((p) => p.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
}

function boxPoint(network: Network, id: string): Point | null {
  const box = network.interlockings.find((b) => b.id === id);
  if (!box) return null;
  const placed = interlockingBuildingPlacement(box);
  return placed ? { x: placed.x, y: placed.y } : box.point;
}

function westhafenJump(network: Network, id: string) {
  if (!westhafenScenery()) return null;
  if (id === 'westhafen-water') {
    const crane = waterCraneSites(network).find(
      (site) => site.id === 'platform',
    );
    return crane ? { point: crane.ground, scale: 15 } : null;
  }
  if (id === 'westhafen-y' && network.nodes.wu1) {
    const { x, y } = network.nodes.wu1.point;
    return { point: { x: x - 37, y }, scale: 5 };
  }
  if (id === 'westhafen-west' && network.nodes.x2a) {
    const a = network.nodes.x2a.point,
      b = network.nodes.x1b.point;
    return { point: { x: (a.x + b.x) / 2 + 6, y: a.y }, scale: 2.8 };
  }
  if (id === 'westhafen-ramps' && network.nodes.je && network.nodes.gf2) {
    const a = network.nodes.gf2.point,
      b = network.nodes.je.point;
    return { point: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, scale: 0.6 };
  }
  if (id === 'westhafen-sand' && network.nodes.gh)
    return { point: network.nodes.gh.point, scale: 4 };
  if (id === 'westhafen-truss') return { point: WEST_TRUSS, scale: 5 };
  if (id === 'westhafen-arch') return { point: EAST_ARCH, scale: 6 };
  return stationJump(network, id);
}
function stationJump(network: Network, id: string) {
  if (id === 'westhafen-east-line')
    return { point: { x: 1840, y: 0 }, scale: 2.6 };
  if (id === 'westhafen-west-line')
    return { point: { x: -1440, y: 0 }, scale: 2.6 };
  if (id === 'westhafen-herd') return { point: { x: 343, y: 302 }, scale: 6.5 };
  if (id === 'westhafen-farm') return { point: { x: 343, y: 300 }, scale: 8.5 };
  if (id === 'westhafen-fields')
    return { point: { x: 330, y: 294 }, scale: 2.05 };
  if (id === 'westhafen-cleaning')
    return { point: { x: 566, y: 27 }, scale: 5.3 };
  if (id === 'westhafen-step') return { point: { x: -6, y: 4 }, scale: 9 };
  if (id === 'westhafen-hall') return { point: { x: 106, y: 13 }, scale: 2.65 };
  if (id === 'westhafen-square')
    return { point: { x: -15, y: -31 }, scale: 6.4 };
  if (id === 'westhafen-road') return { point: ROAD_PORTAL, scale: 13 };
  return cityJump(network, id) ?? harbourJump(network, id);
}

function harbourJump(network: Network, id: string) {
  if (id === 'westhafen-access')
    return { point: { x: 650, y: 52 }, scale: 3.6 };
  if (id === 'westhafen-port-road')
    return { point: { x: 52, y: 187 }, scale: 2.55 };
  if (id === 'westhafen-yard')
    return { point: { ...WESTHAFEN_YARD, y: 89 }, scale: 5 };
  if (id === 'westhafen-coal' && network.nodes.k2e) {
    const { x, y } = network.nodes.k2e.point;
    return { point: { x: x + 65, y }, scale: 4.1 };
  }
  if (id === 'westhafen-westbank' && network.quay)
    return { point: quayWorld(network.quay, { x: -5, y: 237 }), scale: 2.55 };
  if (id === 'westhafen-eastbank' && network.quay)
    return { point: quayWorld(network.quay, { x: 135, y: -201 }), scale: 3.3 };
  if (id === 'westhafen-mill' && network.quay)
    return { point: northQuayPoint(network.quay, 56, -15), scale: 3.65 };
  if (id === 'westhafen-ship') {
    const point = westhafenQuayFocus(network, -4);
    return point && { point, scale: 9 };
  }
  if (id === 'westhafen-quay' || id === 'westhafen-district') {
    const point = westhafenQuayFocus(
      network,
      id === 'westhafen-district' ? 93 : 5,
    );
    return point && { point, scale: 5 };
  }
  return null;
}

function localJump(network: Network, id: string) {
  const site = network.stations?.[0]?.navigation?.jumps?.find(
    (t) => t.id === id,
  );
  if (site?.edgeId) {
    const edge = network.edges[site.edgeId];
    return (
      edge && {
        point: sample(edge.geometry, site.distance ?? 0),
        scale: site.scale ?? 8,
      }
    );
  }
  return null;
}

export function jumpView(network: Network, id: string) {
  const local = localJump(network, id);
  if (local) return local;
  if (id === 'cutting' && network.edges.line)
    return { point: sample(network.edges.line.geometry, 520), scale: 5 };
  if (id === 'Va') {
    const pos = network.signals.find((s) => s.id === id)?.position;
    return (
      pos && {
        point: sample(network.edges[pos.edgeId].geometry, pos.distance),
        scale: PLACE_SCALE,
      }
    );
  }
  if (id.startsWith('westhafen-')) return westhafenJump(network, id);
  if (id === 'station') {
    if (network.stations?.[0]?.id === 'kw')
      return { point: { x: 270, y: 3 }, scale: 5 };
    const point = stationPoint(network);
    return point && { point, scale: STATION_SCALE };
  }
  const point =
    boxPoint(network, id) ?? industryFocusPoint(network, id as IndustryId);
  return point && { point, scale: PLACE_SCALE };
}

export function modalOpen() {
  return (
    typeof document !== 'undefined' &&
    !!document.querySelector('[aria-modal="true"]')
  );
}

function cityJump(network: Network, id: string) {
  if (id === 'westhafen-post') return { point: { x: -48, y: 22 }, scale: 7.5 };
  if (id === 'westhafen-gardens')
    return { point: { x: 526, y: -14 }, scale: 5.8 };
  if (id === 'westhafen-market')
    return { point: { x: -87, y: -35 }, scale: 12 };
  if (id === 'westhafen-city') return { point: { x: 60, y: -51 }, scale: 2.35 };
  if (id === 'westhafen-east' && network.nodes.b1e && network.nodes.w1) {
    const { y } = network.nodes.b1e.point;
    return {
      point: {
        x: (network.nodes.ep3.point.x + network.nodes.w1.point.x) / 2,
        y: (y + network.nodes.w1.point.y) / 2,
      },
      scale: 2.5,
    };
  }
  return null;
}
