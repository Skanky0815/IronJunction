import type { Consist, GameState, Leg } from '../shared/types';

// Presentation-only smoothing between authoritative snapshots. The worker
// advances the simulation in fixed 50 ms steps; the renderer runs a render
// clock in simulation time about one step behind the newest snapshot and
// interpolates consist heads between the two surrounding snapshots. The
// simulation state itself is never changed.
type Entry = { time: number; state: GameState };
const MAX_ENTRIES = 6;

function compatiblePath(a: Leg[], b: Leg[]) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++)
    if (a[i].edgeId !== b[i].edgeId || a[i].direction !== b[i].direction)
      return false;
  return true;
}
function sameVehicles(a: Consist, b: Consist) {
  return (
    a.vehicleIds.length === b.vehicleIds.length &&
    a.vehicleIds.every((id, i) => id === b.vehicleIds[i]) &&
    !a.offstage === !b.offstage
  );
}

export class SnapshotInterpolator {
  private entries: Entry[] = [];
  private renderTime: number | null = null;
  private view: { key: string; state: GameState } | null = null;

  push(state: GameState) {
    const last = this.entries.at(-1);
    if (last?.state === state) return;
    // A command publishes a new snapshot at the same simulation time.
    if (last && state.time <= last.time) this.entries.pop();
    if (state.time < (this.entries.at(-1)?.time ?? -Infinity))
      this.entries = [];
    this.entries.push({ time: state.time, state });
    if (this.entries.length > MAX_ENTRIES) this.entries.shift();
  }

  // Advance the render clock by the real frame time and return the state to
  // draw. Returns the newest snapshot itself when nothing moves.
  frame(frameSeconds: number): GameState | null {
    const latest = this.entries.at(-1);
    if (!latest) return null;
    const previous = this.entries.at(-2);
    const step = previous ? latest.time - previous.time : 0;
    const target = latest.time - step;
    if (
      this.renderTime === null ||
      Math.abs(this.renderTime - target) > Math.max(0.5, 4 * step)
    )
      this.renderTime = target;
    else if (!latest.state.paused) {
      this.renderTime += Math.min(frameSeconds, 0.1) * latest.state.speed;
      // Gently follow the snapshot stream to absorb arrival jitter.
      this.renderTime += (target - this.renderTime) * 0.08;
    }
    const oldest = this.entries[0].time;
    this.renderTime = Math.min(latest.time, Math.max(oldest, this.renderTime));
    let a = this.entries[0],
      b = latest;
    for (let i = 0; i < this.entries.length - 1; i++)
      if (
        this.entries[i].time <= this.renderTime &&
        this.entries[i + 1].time >= this.renderTime
      ) {
        a = this.entries[i];
        b = this.entries[i + 1];
        break;
      }
    const moving = b.state.consists.some(
      (c) =>
        c.speed > 0 || a.state.consists.find((x) => x.id === c.id)?.speed !== 0,
    );
    if (!moving || b.time <= a.time) return latest.state;
    const alpha = Math.min(
      1,
      Math.max(0, (this.renderTime - a.time) / (b.time - a.time)),
    );
    // Draw the newest snapshot (selection, signals, routes) with heads
    // interpolated between the surrounding snapshots.
    const consists = latest.state.consists.map((c) => {
      const before = a.state.consists.find((x) => x.id === c.id),
        after = b.state.consists.find((x) => x.id === c.id);
      if (
        !before ||
        !after ||
        !sameVehicles(before, c) ||
        !sameVehicles(after, c) ||
        !compatiblePath(before.path, c.path) ||
        !compatiblePath(after.path, c.path) ||
        before.path.length > c.path.length ||
        after.path.length > c.path.length
      )
        return c;
      const head = before.head + (after.head - before.head) * alpha;
      return head === c.head ? c : { ...c, head };
    });
    const key = `${latest.time}/${this.renderTime.toFixed(4)}`;
    if (this.view?.key === key) return this.view.state;
    const state = { ...latest.state, consists };
    this.view = { key, state };
    return state;
  }
}
