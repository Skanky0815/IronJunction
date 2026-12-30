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
  lineId: string;
  link: PortalLink;
};

export type TrackLine = {
  freightBraking?: { speedKmh: number; gradientPermille: number };
  id: string;
  name: string;
  interlockingId: string;
  homeSignal?: string;
  running?: 'inbound' | 'outbound';
  track?: string;
  edges: string[];
};
