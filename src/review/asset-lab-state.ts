import type { CraneSwingDirection } from '../rendering/water-crane-state';
import { t3WaterTarget } from '../rendering/water-crane-state';
export type AssetKind = 'crane' | 't3' | 'g10' | 'open';
export type LabAsset = {
  id: string;
  kind: AssetKind;
  x: number;
  y: number;
  angle: number;
};
export type LabState = {
  assets: LabAsset[];
  selected: string | null;
  zoom: number;
  panX: number;
  panY: number;
  snap: boolean;
  anchors: boolean;
  grid: boolean;
  elapsed: number | null;
  playing: boolean;
  swingDirection: CraneSwingDirection;
};
export const LABELS: Record<AssetKind, string> = {
  crane: 'Wasserkran',
  t3: 'T3',
  g10: 'G-Wagen',
  open: 'O-Wagen',
};
const KEY = 'ironjunction.assetLab.v1';
export function defaults(): LabAsset[] {
  return [
    { id: 'K01', kind: 'crane', x: 0, y: -3.8, angle: 0 },
    { id: 'T01', kind: 't3', x: 0, y: 0, angle: 0 },
    { id: 'G01', kind: 'g10', x: -10, y: 0, angle: 0 },
  ];
}
function valid(value: unknown): value is LabAsset {
  if (!value || typeof value !== 'object') return false;
  const a = value as Record<string, unknown>;
  return (
    typeof a.id === 'string' &&
    /^[KTGO]\d{2,3}$/.test(a.id) &&
    ['crane', 't3', 'g10', 'open'].includes(String(a.kind)) &&
    ['x', 'y', 'angle'].every(
      (k) => typeof a[k] === 'number' && Number.isFinite(a[k]),
    ) &&
    Math.abs(Number(a.x)) <= 80 &&
    Math.abs(Number(a.y)) <= 20 &&
    Math.abs(Number(a.angle)) <= Math.PI * 2
  );
}
export function loadAssets() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (
      Array.isArray(data) &&
      data.length <= 24 &&
      data.every(valid) &&
      new Set(data.map((a) => a.id)).size === data.length
    )
      return data;
  } catch {
    return defaults();
  }
  return defaults();
}
export function saveAssets(state: LabState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state.assets));
  } catch {
    return;
  }
}
export function nextAsset(state: LabState, kind: AssetKind): LabAsset {
  const prefix = { crane: 'K', t3: 'T', g10: 'G', open: 'O' }[kind];
  let i = 1;
  while (
    state.assets.some((a) => a.id === `${prefix}${String(i).padStart(2, '0')}`)
  )
    i++;
  const id = `${prefix}${String(i).padStart(2, '0')}`;
  return {
    id,
    kind,
    x: Math.max(-80, Math.min(80, Math.round(-state.panX / state.zoom))),
    y: kind === 'crane' ? -3.8 : 0,
    angle: 0,
  };
}
export function localTarget(crane: LabAsset, vehicle: LabAsset) {
  return t3WaterTarget(vehicle, crane);
}
