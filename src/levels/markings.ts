export type TrackMark = {
  id: string;
  edge?: string;
  group: string;
  text?: string;
  fraction?: number;
} & ({ x: number; y: number } | { x?: never; y?: never });

export type MapMarkings = {
  tracks?: readonly TrackMark[];
  openEnds?: readonly string[];
};

export const trackGroup = (group: string, ...ids: string[]): TrackMark[] =>
  ids.map((id) => ({ id, group }));
