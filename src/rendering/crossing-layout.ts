import { point, transform } from './modular/assembly';
import { CROSSING_WINCH_OUTLET } from './crossing-barrier-model';

export const CROSSING_BARRIER_DISTANCE = 6.1;
export const CROSSING_WARNING_DISTANCE = CROSSING_BARRIER_DISTANCE + 2.1;
export const CROSSING_WINCH_YAW = Math.PI * 0.75;
export const crossingTrackDuctEnd = (width: number) =>
  point(-width / 2 - 4.5, -4.3);
export const crossingWinchPosition = (width: number) => {
  const end = crossingTrackDuctEnd(width);
  const offset = transform(CROSSING_WINCH_OUTLET, point(), CROSSING_WINCH_YAW);
  return point(end.x - offset.x, end.y - offset.y);
};
export const crossingKeeperPosition = (width: number) =>
  point(-width / 2 - 5.3, -8.1);
export const crossingWinchOutlet = (width: number) =>
  transform(
    CROSSING_WINCH_OUTLET,
    crossingWinchPosition(width),
    CROSSING_WINCH_YAW,
  );
