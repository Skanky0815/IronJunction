import { stationKeys, type StationKey } from '../levels/catalog';
export { stationKeys, type StationKey };
export const defaultStation: StationKey = 'falkenried';
export function isStationKey(value: unknown): value is StationKey {
  return stationKeys.some((id) => id === value);
}
