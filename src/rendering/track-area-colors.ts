export type TrackAreaKind = 'connection' | 'operation' | 'service';

export const TRACK_AREA_COLORS: Record<TrackAreaKind, number> = {
  connection: 0xd9bf78,
  operation: 0x8fb4d6,
  service: 0xc79ad0,
};

export const trackAreaCss = (kind: TrackAreaKind) =>
  `#${TRACK_AREA_COLORS[kind].toString(16).padStart(6, '0')}`;
