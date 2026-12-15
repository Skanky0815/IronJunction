const SCENES = [
  'titel',
  'stellwerk',
  'schotter',
  'weichenstrasse',
  'bahnhof',
  'kleinwalde',
  'signale',
] as const;
export type LandingCaptureScene = (typeof SCENES)[number];

export function landingCaptureScene() {
  if (!import.meta.env.DEV || typeof location === 'undefined') return null;
  const scene = new URLSearchParams(location.search).get('aufnahme');
  return SCENES.find((name) => name === scene) ?? null;
}
