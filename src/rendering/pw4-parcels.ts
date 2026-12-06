import { point } from './modular/assembly';
import { pw3Parcels } from './pw3-parcels';
export function pw4Parcels() {
  const parcels = pw3Parcels().filter((p) => p.id.startsWith('pw3:parcel:'));
  return [-4.15, 4.15].flatMap((x) =>
    parcels.map((p) => ({
      ...p,
      id: `pw4:parcel:${x}:${p.id}`,
      parent: 'pw4',
      origin: point(p.origin.x + x - 0.75, p.origin.y, p.origin.z - 0.08),
    })),
  );
}
