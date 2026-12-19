import { point } from './modular/assembly';
import { pw3Parcels } from './pw3-parcels';
export function pw4Parcels(doors = [-4.15, 4.15]) {
  const parcels = pw3Parcels().filter((p) => p.id.startsWith('pw3:parcel:'));
  return doors.flatMap((x) =>
    parcels.map((p) => ({
      ...p,
      id: `pw4:parcel:${x}:${p.id}`,
      parent: 'pw4',
      origin: point(p.origin.x + x - 0.75, p.origin.y, p.origin.z - 0.08),
    })),
  );
}
