import type { Switch } from '../../shared/types';

export const TONGUE_DURATION = 1.2;

export function tongueTravel(sw: Switch, elapsed: number | null) {
  const target = sw.active === sw.branches[1] ? 1 : 0;
  if (elapsed === null) return target;
  const t = Math.max(0, Math.min(1, elapsed / TONGUE_DURATION));
  const eased = t * t * (3 - 2 * t);
  return target ? eased : 1 - eased;
}

export const TONGUE_FOLLOW_DELAY = 0.18;

export function tongueBranchTravel(
  sw: Switch,
  elapsed: number | null,
  branch: number,
) {
  const target = sw.active === sw.branches[1] ? 1 : 0;
  if (elapsed === null) return target;
  const time = target ? elapsed : TONGUE_DURATION - elapsed;
  const delay = branch === 1 ? TONGUE_FOLLOW_DELAY : 0;
  const t = Math.max(
    0,
    Math.min(1, (time - delay) / (TONGUE_DURATION - TONGUE_FOLLOW_DELAY)),
  );
  return t * t * (3 - 2 * t);
}
