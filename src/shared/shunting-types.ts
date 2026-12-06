export type ShuntStep =
  | { kind: 'drive'; edgeId: string; distance: number; label: string }
  | { kind: 'couple'; wagonIds: string[]; label: string }
  | { kind: 'detach'; wagonIds: string[]; label: string };
export type ShuntingStatus =
  'ready' | 'running' | 'paused' | 'done' | 'cancelled';
export type ShuntingOrder = {
  locomotiveId: string;
  steps: ShuntStep[];
  current: number;
  started: boolean;
  reported: boolean;
  status: ShuntingStatus;
  reason: string;
};
