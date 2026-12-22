import { applyInterlockingPlan } from './interlocking-plan';
import { levelData, buildStation, type LevelData } from '../levels/catalog';
import type { StationKey } from '../shared/district';
import type { Network } from '../shared/types';
import { linesFor, portalsFor } from '../levels/network/connections';
import { buildTurnouts, findCrossings, geometryIssues } from './trackwork';

function buildNetwork(level: LevelData) {
  const { layout, id } = level;
  const n = layout.tracks();
  n.turnouts = buildTurnouts(n);
  const found = findCrossings(n);
  n.crossings = layout.crossings?.(found) ?? found;
  layout.equipment(n);
  applyInterlockingPlan(n);
  n.stations = [buildStation(id)];
  n.lines = linesFor(level.links);
  n.portals = portalsFor(n, level.links);
  const issues = geometryIssues(n, layout.tight);
  if (issues.length) throw Error(issues.join('; '));
  return structuredClone(n);
}
const builtNetworks = new Map<StationKey, Network>();
function cachedNetwork(level: LevelData) {
  let network = builtNetworks.get(level.id);
  if (!network) {
    network = buildNetwork(level);
    builtNetworks.set(level.id, network);
  }
  return structuredClone(network);
}
export function stationDefinition(id: StationKey) {
  const level = levelData(id);
  return { ...level, network: () => cachedNetwork(level) };
}
export type StationDefinition = ReturnType<typeof stationDefinition>;
