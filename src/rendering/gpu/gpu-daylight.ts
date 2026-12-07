import { daylightAt, NOON, parseHour } from '../daylight';
import type { Daylight } from '../daylight';
import { view } from './gpu-model';

const FILL = 0.45;
let shown = NOON,
  minute = Number.NaN,
  shownTime = 13 * 3600;

function upload(d: Daylight) {
  const u = view.uniforms;
  (u.uSun as Float32Array).set([...d.sun, d.direct]);
  (u.uDay as Float32Array).set([...d.tint, FILL]);
  view.update();
}

export function fixedHour() {
  if (!__TEST_LEVELS__ || typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('uhrzeit');
  return raw === null ? null : parseHour(raw);
}

export function setGpuDaylight(seconds: number, hour = fixedHour()) {
  const time = hour === null ? seconds : hour * 3600,
    key = Math.floor(time / 60);
  if (key === minute) return false;
  minute = key;
  shownTime = time;
  shown = daylightAt(time);
  upload(shown);
  return true;
}

export const gpuDaylight = () => shown;
export const daylightTime = () => shownTime;

export function withNoonDaylight<T>(draw: () => T) {
  const current = shown;
  upload(NOON);
  try {
    return draw();
  } finally {
    upload(current);
  }
}
