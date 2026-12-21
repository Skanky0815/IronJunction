import type { Point } from '../shared/types';

export type PlatformFurniture = {
  kind: 'lamp' | 'bench' | 'hut';
  offsets: readonly number[];
  dy?: number;
  angle?: number;
  repeat?: number;
};

export type PlatformPlan = {
  tracks?: readonly string[];
  surface: 'paved' | 'gravel';
  westEnd?: 'open' | { segments: number };
  eastEnd?: 'open' | { segments: number };
  crossings?: readonly Point[];
  furniture?: readonly PlatformFurniture[];
} & (
  | { strip: string }
  | { center: Point; segments: number }
  | { boards: string; y: number }
);
