import { oldPost } from '../shared/bay-local-spec';
import { bayMixed } from '../shared/bay-mixed';
import { prCompartments, prLocal } from '../shared/pr-local';
import { bayPost, gwl, localModels } from '../shared/bay-local-spec';
import type { GameState } from '../shared/types';
import {
  connectedExpressGangways,
  type ExpressGangways,
  type GangwayConnection,
} from './express-coach-gangway';
import { point as p, transform, type PlacedPart } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { poseCache } from './pose-cache';
import { vehiclePoses } from '../simulation/track';
import { bogieTrackPose } from './cc-track-pose';
import { prussianKeys } from '../shared/prussian-three-axle';
import { threeAxle } from '../shared/three-axle-coaches';

const black = 0x202322;
const iron = 0x393e3b;
export const isBridge = (part: PlacedPart) =>
  part.id.startsWith('local:bridge:');

export function foldedBridge() {
  return [
    tube(p(0, -0.39, 2.06), p(0, 0.39, 2.06), 0.019, iron),
    box(-0.021, -0.34, 1.205, 0.042, 0.68, 0.685, iron),
  ];
}

function hasPassage(model: string, end: number) {
  if (
    model === oldPost.name ||
    model === bayMixed.bayNmi.name ||
    model === bayMixed.bayNwl.name
  )
    return false;
  if (Object.values(prCompartments).some((c) => c.name === model)) return false;
  return (
    end >= 0 ||
    ![bayPost.name, prLocal.prPPost86.name, prLocal.prPwi99.name].includes(
      model,
    )
  );
}
const localPlatforms = new Set([
  gwl.name,
  bayPost.name,
  ...Object.values(localModels).map((c) => c.name),
]);
const platforms = new Map(
  ([...prussianKeys, 'mffed3i'] as const).map((key) => [
    threeAxle[key].model,
    threeAxle[key].pivot,
  ]),
);
export function localConnections(s: GameState) {
  const cache = poseCache(s);
  if (cache?.bridges) return cache.bridges;
  const links = platformLinks(s);
  if (cache) cache.bridges = links;
  return links;
}
function platformLinks(s: GameState) {
  const links = new Map<string, ExpressGangways>();
  const poses = new Map(
    (poseCache(s)?.vehicles ?? vehiclePoses(s)).map((p) => [p.id, p]),
  );
  const at = (id: string, direction: number) => {
    const pose = poses.get(id),
      v = s.vehicles[id];
    if (!pose || pose.offstage || !v) return;
    const pivot = platforms.get(v.model);
    if (!pivot && !localPlatforms.has(v.model)) return;
    if (!hasPassage(v.model, direction * v.facing)) return;
    const { x, y, angle } = pivot ? bogieTrackPose(s, v, pivot) : pose;
    return { id, x, y, angle, length: v.length, facing: v.facing };
  };
  for (const { vehicleIds: ids } of s.consists) {
    for (let i = 1; i < ids.length; i++) {
      const a = at(ids[i - 1], -1),
        b = at(ids[i], 1);
      if (!a || !b) continue;
      const [left, right] = connectedExpressGangways([a, b]);
      links.set(a.id, { ...links.get(a.id), ...left });
      links.set(b.id, { ...links.get(b.id), ...right });
    }
  }
  return links;
}

export function sameBridges(a?: ExpressGangways, b?: ExpressGangways) {
  if (a === b) return true;
  return [-1, 1].every((e) => {
    const u = a?.[e],
      v = b?.[e];
    if (!u || !v) return u === v;
    return (
      Math.abs(u.angle - v.angle) < 0.001 &&
      Math.hypot(u.seam.x - v.seam.x, u.seam.y - v.seam.y) < 0.001
    );
  });
}

function railing(side: number, link: GangwayConnection) {
  const y = side * 0.39;
  const far = transform(p(0, y), link.seam, link.angle);
  const at = (t: number, z: number) => p(t * far.x, y + t * (far.y - y), z);
  return [
    tube(at(0, 2.1), at(1, 2.1), 0.023, black),
    tube(at(0, 1.32), at(1, 1.32), 0.017, black),
    ...[0, 0.5].flatMap((t) => [
      tube(at(t, 1.32), at(t + 0.5, 2.1), 0.016, iron),
      tube(at(t, 2.1), at(t + 0.5, 1.32), 0.016, iron),
    ]),
  ];
}

export function bridgeParts(parts: PlacedPart[], links?: ExpressGangways) {
  return parts.filter(isBridge).map((part) => {
    const end = Number(part.id.split(':')[2]);
    const connection = links?.[end];
    if (!connection) return part;
    return { ...part, shapes: connectedBridge(part.origin.x, connection) };
  });
}
export function connectedBridge(x: number, connection: GangwayConnection) {
  const { seam, angle } = connection;
  const link = { seam: p(seam.x - x, seam.y), angle };
  const edge = (y: number) => transform(p(0, y, 1.26), link.seam, link.angle);
  const top = [p(0, -0.36, 1.26), p(0, 0.36, 1.26), edge(0.36), edge(-0.36)];
  const base = top.map((q) => ({ ...q, z: 1.215 }));
  return [
    surface(top, iron),
    surface(base, black),
    surface([top[0], top[3], base[3], base[0]], black),
    surface([top[1], top[2], base[2], base[1]], black),
    ...railing(-1, link),
    ...railing(1, link),
  ];
}
