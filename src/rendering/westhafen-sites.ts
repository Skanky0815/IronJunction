export * from '../levels/westhafen/landmarks';
import { networkLevel } from '../levels/catalog';
import { sceneryEnabled } from './scene-mode';
import type { Network } from '../shared/types';
import { quayWorld } from './harbour-quay-model';

export const WESTHAFEN_LEVEL = 'westhafen-personenbahnhof';
export { WESTHAFEN_NORTH } from '../levels/westhafen/shore';

export { hallPoint as WESTHAFEN_HALL } from '../levels/westhafen/objects';
export { stationTerrace } from './terrain/terrace';
export const westhafenScenery = (network: Network) =>
  !!networkLevel(network)?.map.scenery.waterfront && sceneryEnabled();

export function westhafenQuayFocus(network: Network, landward = 27) {
  const quay = network.quay;
  return quay ? quayWorld(quay, { x: quay.length / 2, y: -landward }) : null;
}
