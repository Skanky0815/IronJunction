export const QUARRY_LOADING_DURATION = 12;
export type QuarryLoadingFrame = {
  gate: number;
  flow: number;
  delivered: number;
  stock: number;
  phase: string;
  time: number;
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function quarryLoadingFrame(
  elapsed: number | null,
  value: string,
  ready = true,
): QuarryLoadingFrame {
  if (!ready)
    return {
      ...restFrame('halt'),
      phase: 'Kein passender O-Wagen unter dem mittleren Auslauf',
    };
  if (elapsed === null) return restFrame(value);
  const t = Math.max(0, Math.min(QUARRY_LOADING_DURATION, elapsed)),
    progress = clamp((t - 1.4) / 8);
  return {
    gate: Math.min(clamp(t / 1.4), clamp((10.6 - t) / 1.2)),
    flow: streamFlow(t),
    delivered: progress * 0.8,
    stock: 0.85 - progress * 0.3,
    time: t,
    phase: phase(t),
  };
}
function restFrame(value: string): QuarryLoadingFrame {
  return {
    gate: value === 'proceed' ? 1 : 0,
    flow: 0,
    delivered: value === 'full' ? 0.8 : 0,
    stock: value === 'full' ? 0.55 : 0.85,
    time: 0,
    phase:
      value === 'proceed'
        ? 'Schieber geöffnet'
        : value === 'full'
          ? 'Verladung beendet'
          : 'Geschlossen',
  };
}
function streamFlow(t: number) {
  return t >= 1.4 && t < 9.4 ? 1 : t >= 9.4 && t < 10 ? 1 - (t - 9.4) / 0.6 : 0;
}
function phase(t: number) {
  return t < 1.4
    ? 'Schieber öffnet'
    : t < 9.4
      ? 'Schotter verladen'
      : t < 10.6
        ? 'Schieber schließt'
        : 'Verladung beendet';
}
