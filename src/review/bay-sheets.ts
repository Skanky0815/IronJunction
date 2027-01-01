import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClass } from '../simulation/wagon-classes';
import { baySheetNumber } from '../simulation/wagon-classes-bay-sheets';
import type { LabAsset } from './asset-lab-state';
export const sheetKeys = [
  'bay258',
  'bay258-cab',
  'bay301',
  'bay301-cab',
] as const;
export function baySheetWagon(key: (typeof sheetKeys)[number], mode = 'empty') {
  const spec = wagonClass(FLAT_WAGON_VARIANTS[key].model)!;
  const wagon = wagonVehicle(spec, {
    id: key,
    number: baySheetNumber(spec.key, 1)!,
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
  const cargo = (
    {
      crates: 'Stückgut',
      potatoes: 'Kartoffeln',
      grain: 'Getreidesäcke',
      cattle: 'Vieh',
    } as Record<string, string>
  )[mode];
  const load = spec.goods?.find((g) => g.commodity === cargo);
  if (load) {
    wagon.cargo = load.commodity;
    wagon.load = load.amount;
  }
  return { ...wagon, facing: 1 as const };
}
export function sheetDefaults(keys: readonly string[] = sheetKeys): LabAsset[] {
  return [
    ...keys.flatMap((v, i) =>
      ['side', 'model'].map((m, j) => ({
        id: 'W' + i + j,
        kind: 'flat:' + v + ':' + m,
        x: (i % 2) * 12.4 - 9.5,
        y: (i < 2 ? -8 : 4.5) + j * 5.8,
        angle: j ? Math.PI - 0.11 : 0,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 16.45, y: 0, angle: 0 },
  ];
}
