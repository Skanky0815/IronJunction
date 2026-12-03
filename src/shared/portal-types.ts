import type { TrackPosition } from './types';

export type PortalLink =
  | { kind: 'virtual'; neighbourId: string }
  | { kind: 'scene'; sceneId: string; portalId: string };

export type Portal = {
  id: string;
  name: string;
  position: TrackPosition;
  zone: number;
  lineId: string;
  link: PortalLink;
};
