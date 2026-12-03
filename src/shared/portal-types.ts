import type { TrackPosition } from './types';

export type PortalLink =
  | { kind: 'virtual'; neighbourId: string }
  | { kind: 'scene'; sceneId: string; portalId: string };

export type TravelDirection = 'east' | 'west';

export type Portal = {
  id: string;
  name: string;
  position: TrackPosition;
  zone: number;
  heading: TravelDirection;
  lineId: string;
  link: PortalLink;
};
