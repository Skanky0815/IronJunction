import { alignTable } from '../simulation/turntable';
import { tablePlan } from '../simulation/level-depot';
import type { GameState } from '../shared/types';
export function validateTable(s: GameState, base: GameState) {
  if (base.turntable) {
    const angles = tablePlan(base.network).bays.flatMap((b) => [
      b.angle,
      b.angle + Math.PI,
    ]);
    const t = s.turntable;
    if (
      !t ||
      !Number.isFinite(t.angle) ||
      t.angle < Math.min(...angles) ||
      t.angle > Math.max(...angles) ||
      !angles.includes(t.target)
    )
      throw Error('Ungültige Stellung der Drehscheibe.');
    if (t.angle || t.target)
      alignTable(base.network, t.angle, t.angle === t.target);
  }
}
