import { levelData } from '../levels/catalog';
import { isPlayable } from '../levels/playable';
import {
  defaultStation,
  isStationKey,
  type StationKey,
} from '../shared/district';
export function requestedStation() {
  if (typeof window === 'undefined') return null;
  const station = new URLSearchParams(location.search).get('station');
  return isStationKey(station) && isPlayable(station) ? station : null;
}
export function developmentLevel() {
  if (!__TEST_LEVELS__ || typeof window === 'undefined' || requestedStation())
    return null;
  return new URLSearchParams(location.search).get('testebene');
}
export const requestedTestLevel = developmentLevel;

export function tutorialActive() {
  if (typeof window === 'undefined') return false;
  const id = requestedLevel();
  const tutorial = isStationKey(id)
    ? levelData(id).menu.tutorial?.id
    : undefined;
  return (
    !!tutorial &&
    new URLSearchParams(location.search).get('tutorial') === tutorial
  );
}

export function requestedLevel() {
  return requestedStation() ?? developmentLevel() ?? defaultStation;
}
export function stationUrl(
  id: StationKey,
  mode: 'spiel' | 'netz' | 'tutorial',
) {
  const url = new URL('spiel.html', location.href);
  url.search = location.search;
  url.searchParams.delete('menue');
  url.searchParams.delete('tutorial');
  url.searchParams.delete('partie');
  if (__TEST_LEVELS__) url.searchParams.delete('testebene');
  url.searchParams.set('station', id);
  if (mode === 'tutorial') {
    const tutorial = levelData(id).menu.tutorial?.id;
    if (!tutorial) throw Error('Dieser Bahnhof hat kein Tutorial.');
    url.searchParams.set('tutorial', tutorial);
  } else url.searchParams.set('menue', mode);
  return url;
}

export function fixedTimetableRequested() {
  return new URLSearchParams(location.search).get('fahrplan') !== 'aus';
}
