import type { Vec3 } from '../../rendering/modular/assembly';
import type { AddedPart, BoxField } from '../../rendering/asset-params';
import type { PartOverride } from '../../rendering/modular/shape-override';

export type PartChange = {
  kind: 'part';
  id: string;
  field: BoxField;
  from: number;
  to: number;
};
export type AnchorChange = {
  kind: 'anchor';
  id: string;
  from: Vec3 | null;
  to: Vec3 | null;
};
export type AddedChange = {
  kind: 'added';
  from: AddedPart[];
  to: AddedPart[];
};
export type OverrideChange = {
  kind: 'override';
  id: string;
  from: PartOverride | null;
  to: PartOverride | null;
};
export type Change = PartChange | AnchorChange | AddedChange | OverrideChange;
export type SaveRequest = { asset: string; variant: string; changes: Change[] };
export type Conflict = { change: string; expected: unknown; found: unknown };
export type SaveResult =
  | { status: 'saved'; file: string; changed: number }
  | { status: 'conflict'; file: string; conflicts: Conflict[] }
  | { status: 'invalid'; error: string }
  | { status: 'unavailable'; error: string };
export const SAVE_PATH = '/__asset-editor';
