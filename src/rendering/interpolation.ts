import type { Consist, GameState, Leg } from '../shared/types';

type Entry = { time: number; state: GameState; byId: Map<string, Consist> };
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
function canInterpolate(c: Consist, before?: Consist, after?: Consist) {
  return (
    !!before &&
    !!after &&
    sameVehicles(before, c) &&
    sameVehicles(after, c) &&
    compatiblePath(before.path, c.path) &&
    compatiblePath(after.path, c.path) &&
    before.path.length <= c.path.length &&
    after.path.length <= c.path.length
  );
}
function interpolatedConsists(
  latest: GameState,
  a: Entry,
  b: Entry,
  alpha: number,
) {
  return latest.consists.map((c) => {
    const before = a.byId.get(c.id),
      after = b.byId.get(c.id);
    if (!canInterpolate(c, before, after)) return c;
    const head = before!.head + (after!.head - before!.head) * alpha;
    const uncoupling = blendUncoupling(c, before!, after!, alpha);
    if (head === c.head && uncoupling === c.uncoupling) return c;
    return { ...c, head, ...(uncoupling ? { uncoupling } : {}) };
  });
}
function blendUncoupling(
  c: Consist,
  before: Consist,
  after: Consist,
  alpha: number,
) {
  const u = c.uncoupling,
    a = before.uncoupling,
    b = after.uncoupling;
  if (!u || !a || !b || a.split !== b.split || a.after !== b.after) return u;
  return { ...u, elapsed: a.elapsed + (b.elapsed - a.elapsed) * alpha };
}

export class SnapshotInterpolator {
  private entries: Entry[] = [];
  private renderTime: number | null = null;
  private view: { key: string; state: GameState } | null = null;

  get time() {
    return this.renderTime;
  }

  push(state: GameState) {
    const last = this.entries.at(-1);
    if (last?.state === state) return;
    if (last && state.time <= last.time) this.entries.pop();
    if (state.time < (this.entries.at(-1)?.time ?? -Infinity))
      this.entries = [];
    this.view = null;
    const byId = new Map<string, Consist>();
    for (const c of state.consists) byId.set(c.id, c);
    this.entries.push({ time: state.time, state, byId });
    if (this.entries.length > MAX_ENTRIES) this.entries.shift();
  }

  frame(frameSeconds: number): GameState | null {
    const latest = this.entries.at(-1);
    if (!latest) return null;
    const renderTime = this.advanceRenderTime(latest, frameSeconds);
    const [a, b] = this.surroundingEntries(latest, renderTime);
    const moving = b.state.consists.some(
      (c) => c.speed > 0 || !!c.uncoupling || a.byId.get(c.id)?.speed !== 0,
    );
    if (!moving || b.time <= a.time) return latest.state;
    const key = renderTime.toFixed(4);
    if (this.view?.key === key) return this.view.state;
    const alpha = Math.min(
      1,
      Math.max(0, (renderTime - a.time) / (b.time - a.time)),
    );
    const consists = interpolatedConsists(latest.state, a, b, alpha);
    const state = { ...latest.state, consists };
    this.view = { key, state };
    return state;
  }

  private advanceRenderTime(latest: Entry, frameSeconds: number) {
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
      this.renderTime += (target - this.renderTime) * 0.08;
    }
    const oldest = this.entries[0].time;
    this.renderTime = Math.min(latest.time, Math.max(oldest, this.renderTime));
    return this.renderTime;
  }

  private surroundingEntries(latest: Entry, renderTime: number) {
    for (let i = 0; i < this.entries.length - 1; i++)
      if (
        this.entries[i].time <= renderTime &&
        this.entries[i + 1].time >= renderTime
      )
        return [this.entries[i], this.entries[i + 1]] as const;
    return [this.entries[0], latest] as const;
  }
}
