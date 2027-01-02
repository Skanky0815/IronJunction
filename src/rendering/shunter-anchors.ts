import { XVIIIH, xviiihOffset } from '../shared/xviiih-geometry';
import { BAY55, bay55Offset } from '../shared/bay55-geometry';
import { G34H, g34hOffset } from '../shared/g34h-geometry';
import { P35N, p35nOffset } from '../shared/p35n-geometry';
import {
  G1,
  G2,
  G41,
  G42,
  G43,
  G51,
  G54,
  P1,
  P2,
  P2M,
  P32,
} from '../shared/s1-geometry';
import { p42Entries } from '../shared/p42-family';
import { p8Entries } from '../shared/p8-geometry';
import { earlyEntries, g12Entries } from '../shared/g12-family';
import { engineExtension, g12Extension } from '../shared/g12-geometry';
import { s36Offset } from '../shared/s36-geometry';
import { s1DisplayOffset } from './s1-model';
import {
  S4,
  S51,
  P41,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P41O,
  S52O,
  S3O,
  S52,
  P42,
  S6,
  S10,
  S102,
  S101,
} from '../shared/s3-geometry';
import { s3DisplayOffset } from './s3-model';
import { g10lDisplayOffset } from './g10l-model';
import { g12DisplayOffset } from './g12-model';
import type { GameState, Vehicle } from '../shared/types';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { locoSlot } from '../shared/shunter-platforms';
import { vehicleParts } from '../shared/vehicle-parts';
import { renderPartPoses } from './vehicle-grade';
import { wagonPersonnelAnchor } from './personnel-wagon-anchors';
import { p8DisplayOffset } from './p8-model';
import { s9DisplayOffset } from './s9-model';
import { g3DisplayOffset } from './g3-model';
import { g81DisplayOffset } from './g81-model';

type Pose = { x: number; y: number; angle: number };
type Unit = 'engine' | 'tender';

const OFFSETS: Record<string, (unit: Unit) => number> = {
  ...p8Entries(p8DisplayOffset),
  [XVIIIH.model]: xviiihOffset,
  [BAY55.model]: bay55Offset,
  [G34H.model]: g34hOffset,
  [P35N.model]: p35nOffset,
  'Bayerische S 3/6': s36Offset,
  'Preußische S 9': s9DisplayOffset,
  'Preußische P 3.1': s1DisplayOffset,
  'Mecklenburgische P 3.1': s1DisplayOffset,
  'Preußische G 1': (unit) => s1DisplayOffset(unit, G1),
  'Preußische G 2': (unit) => s1DisplayOffset(unit, G2),
  'Preußische G 4.1': (unit) => s1DisplayOffset(unit, G41),
  'Preußische G 4.2': (unit) => s1DisplayOffset(unit, G42),
  'Preußische G 4.3': (unit) => s1DisplayOffset(unit, G43),
  'Preußische G 5.1': (unit) => s1DisplayOffset(unit, G51),
  'Preußische G 5.4': (unit) => s1DisplayOffset(unit, G54),
  'Preußische P 1': (unit) => s1DisplayOffset(unit, P1),
  'Preußische P 2': (unit) => s1DisplayOffset(unit, P2),
  'Mecklenburgische P 2': (unit) => s1DisplayOffset(unit, P2M),
  'Preußische P 3.2': (unit) => s1DisplayOffset(unit, P32),
  'Preußische S 1': s1DisplayOffset,
  'Preußische S 3': s3DisplayOffset,
  'Elsaß-Lothringische S 3': s3DisplayOffset,
  'Elsaß-Lothringische S 4': s3DisplayOffset,
  'Preußische S 4': () => -S4.tenderCenter,
  ...p42Entries(() => -P42.tenderCenter),
  'Sächsische VIII V1': () => -VIIIV1.tenderCenter,
  'Preußische S 2': () => -S2.tenderCenter,
  'Preußische S 7': () => -S7.tenderCenter,
  'Preußische P 7': () => -P7.tenderCenter,
  'Preußische P 10': () => -P10.tenderCenter,
  'Preußische P 6': () => -P6.tenderCenter,
  'Sächsische XII H2': () => -XIIH2.tenderCenter,
  'Preußische P 4.1': () => -P41.tenderCenter,
  'Oldenburgische P 4.1': () => -P41O.tenderCenter,
  'Oldenburgische S 5.2': () => -S52O.tenderCenter,
  'Oldenburgische S 3': () => -S3O.tenderCenter,
  'Preußische S 5.2': () => -S52.tenderCenter,
  'Preußische S 6': () => -S6.tenderCenter,
  'Preußische S 10': () => -S10.tenderCenter,
  'Preußische S 10.2': () => -S102.tenderCenter,
  'Preußische S 10.1': () => -S101.tenderCenter,
  'Elsaß-Lothringische S 10.1': () => -S101.tenderCenter,
  'Elsaß-Lothringische S 10.1 von Borries': () => -S101.tenderCenter,
  'Preußische S 5.1': () => -S51.tenderCenter,
  'Elsaß-Lothringische S 5': () => -S51.tenderCenter,
  'Preußische G 3': g3DisplayOffset,
  'Elsaß-Lothringische G 3': g3DisplayOffset,
  'Mecklenburgische G 3': g3DisplayOffset,
  'Preußische G 10': g10lDisplayOffset,
  'Elsaß-Lothringische G 10': g10lDisplayOffset,
  ...earlyEntries(() => g12DisplayOffset),
  ...g12Entries(() => g12DisplayOffset),
  'Preußische G 7.1': (unit) => g81DisplayOffset(unit, 'g71'),
  'Preußische G 7.2': (unit) => g81DisplayOffset(unit, 'g72'),
  'Preußische G 7.3': (unit) => g81DisplayOffset(unit, 'g73'),
  'Preußische G 8.2': (unit) => g81DisplayOffset(unit, 'g82'),
  'Preußische G 8.3': (unit) => g81DisplayOffset(unit, 'g83'),
  'Preußische G 9': (unit) => g81DisplayOffset(unit, 'g9'),
  'Preußische G 8': (unit) => g81DisplayOffset(unit, true),
  'Preußische G 8.1': g81DisplayOffset,
  'Elsaß-Lothringische G 8.1': g81DisplayOffset,
  'Mecklenburgische G 8.1': g81DisplayOffset,
};

export function shunterAnchor(
  v: Vehicle,
  end: 1 | -1,
  y: 1 | -1 = end,
): Vec3 | null {
  if (v.kind !== 'locomotive') return wagonPersonnelAnchor(v, end);
  const slot = locoSlot(v.model, end);
  return slot ? point(slot.x, y * slot.y, slot.z) : null;
}

export function locoSlotFrame(
  s: GameState,
  v: Vehicle,
  pose: Pose,
  end: 1 | -1 = -1,
): { pose: Pose; dx: number } {
  const offset = OFFSETS[v.model];
  if (!offset || vehicleParts(v.model, v.length).length < 2)
    return { pose, dx: 0 };
  const unit: Unit =
    (v.model === 'Bayerische S 3/6' ||
      v.model === XVIIIH.model ||
      v.model === BAY55.model ||
      v.model === G34H.model ||
      v.model === P35N.model) &&
    end === 1
      ? 'engine'
      : 'tender';
  const part = renderPartPoses(s, v.id).find((p) => p.partId === unit);
  const total = g12Extension(v),
    extra = total - engineExtension(total);
  return part
    ? { pose: part, dx: offset(unit) + (extra < 0 ? -extra : end * extra) / 2 }
    : { pose, dx: 0 };
}
