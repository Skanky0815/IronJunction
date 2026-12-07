export const DAY = 86400;
export const SERVICE_START = 8 * 3600;
export const SERVICE_END = 21 * 3600;

export function dayOf(time: number) {
  return Math.floor(time / DAY);
}

export function timeOfDay(time: number) {
  return time - dayOf(time) * DAY;
}

export function inServiceHours(time: number) {
  const t = timeOfDay(time);
  return t >= SERVICE_START && t < SERVICE_END;
}

export function nextServiceStart(time: number) {
  const start = dayOf(time) * DAY + SERVICE_START;
  return start > time ? start : start + DAY;
}

export function dailySeed(seed: number, time: number) {
  return (seed + Math.imul(dayOf(time), 0x9e3779b1)) >>> 0;
}
