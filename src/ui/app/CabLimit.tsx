import {
  cabLimits,
  SPEED_TOLERANCE_KMH,
} from '../../simulation/cab-violations';
import type { Consist, GameState } from '../../shared/types';

export function CabLimit({ state, c }: { state: GameState; c: Consist }) {
  const { now, ahead } = cabLimits(state, c);
  const fast = c.speed * 3.6 > now + SPEED_TOLERANCE_KMH;
  return (
    <span className="cab-limit" data-fast={fast}>
      Erlaubt {now} km/h{ahead !== null && ` · gleich ${ahead}`}
    </span>
  );
}
