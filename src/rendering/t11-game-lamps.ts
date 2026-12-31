import { werraLamp } from './t43-model';
import { halleLamp } from './t42-model';
import { stadtbahnLamp } from './t41-model';
import { magdeburgLamp } from './t2-model';
import { brombergLamp } from './t1-model';
import { lamp as omnibusLamp } from './t0-anchors';
import {
  cityBase,
  cityExtension,
  cityKey,
  type CityVariant,
} from './t11-layout';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { point, project, transform } from './modular/assembly';
import {
  t141Lamp,
  t14LampLift,
  wannseeLampLift,
  t11LampPosition,
} from './t11-lamps';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink, LampSpot } from './loco-lamps';
function spotOffsets(spots: LampSpot[], key: CityVariant = 't11') {
  const lift =
    key === 't141'
      ? t141Lamp.lift
      : cityBase(key) === 't14'
        ? t14LampLift
        : key === 't52'
          ? wannseeLampLift
          : 0;
  return spots.map(({ end, side }) => {
    if (
      key === 't0' ||
      key === 't1' ||
      key === 't2' ||
      key === 't41' ||
      key === 't43' ||
      key === 't42'
    ) {
      const { x, y, z } =
        key === 't43'
          ? werraLamp(end, side)
          : key === 't42'
            ? halleLamp(end, side)
            : key === 't41'
              ? stadtbahnLamp(end, side)
              : key === 't2'
                ? magdeburgLamp(end, side)
                : key === 't1'
                  ? brombergLamp(end, side)
                  : omnibusLamp(end, side);
      return point(x + 0.11 * end, y, z);
    }
    const lamp = t11LampPosition(end, side);
    return point(
      lamp.x +
        (key === 't141' && end === 1 ? t141Lamp.x : 0) +
        end * (0.11 + cityExtension(key)),
      lamp.y,
      lamp.z + (end === 1 ? lift : 0),
    );
  });
}
export function t11SpotPoints(spots: LampSpot[], angle: number) {
  return spotOffsets(spots).map((p) => project(transform(p, point(), angle)));
}
export function t11GameLightPoints(
  facing: number,
  mode: string,
  angle: number,
) {
  return t11SpotPoints(locoLampSpots(facing, mode), angle);
}
export function t11Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: VehiclePose,
  tail = false,
) {
  const spots = locoLampSpots(v.facing, mode, tail);
  spotOffsets(spots, cityKey(v.model)).forEach((p, i) =>
    lampLight(sink, pose, p, spots[i]),
  );
}
