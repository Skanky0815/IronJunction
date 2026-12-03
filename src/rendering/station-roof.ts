import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { STATION_MODULES } from './station-model';
import type { StationModule } from './station-model';
import { stationRoofLayout } from './station-roof-layout';
import { roofCover, gableEnds } from './station-roof-cover';
import { roofTrim, roofGutters, roofChimney } from './station-roof-trim';
export { roofHeight } from './station-roof-layout';

export function stationRoof(m: StationModule): Part[] {
  const r = stationRoofLayout(m);
  const placement = {
    parent: m.id,
    origin: point(),
    yaw: STATION_MODULES[m.kind].frontGable ? Math.PI / 2 : 0,
  };
  return [
    { ...placement, id: `${m.id}:gable`, shapes: gableEnds(r) },
    {
      ...placement,
      id: `${m.id}:roof`,
      shapes: [
        ...roofCover(r),
        ...roofTrim(r),
        ...roofGutters(r),
        ...roofChimney(r.eave),
      ],
    },
  ];
}
