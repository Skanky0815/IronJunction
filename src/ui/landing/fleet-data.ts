import type { Vehicle } from '../../shared/types';
import { locomotiveClasses } from '../../simulation/locomotive-classes';
import { wagonClasses } from '../../simulation/wagon-classes';
import {
  finishedLocomotive,
  finishedWagon,
} from '../../simulation/finished-vehicles';
import { coachFamily } from '../catalog/coach-families';

export type FleetGroup = 'locomotives' | 'coaches' | 'goods';
type FleetVariant = { label: string; model: string; kind: Vehicle['kind'] };
export type FleetEntry = {
  id: string;
  group: FleetGroup;
  title: string;
  subtitle: string;
  variants: FleetVariant[];
};

const locomotives = locomotiveClasses.filter(finishedLocomotive);
const wagons = wagonClasses.filter(finishedWagon);
export const fleetCounts = {
  locomotives: locomotives.length,
  wagons: wagons.length,
};

function wagonEntries(): FleetEntry[] {
  const seen = new Set<string>();
  return wagons.flatMap<FleetEntry>((c) => {
    const family = coachFamily(c.key);
    const id = family?.id ?? c.key;
    if (seen.has(id)) return [];
    seen.add(id);
    const members = family
      ? family.keys.flatMap((key) => wagons.filter((w) => w.key === key))
      : [c];
    return [
      {
        id,
        group: c.group === 'Güter' ? 'goods' : 'coaches',
        title: family?.title ?? c.mark,
        subtitle: family ? members.map((m) => m.mark).join(' · ') : c.name,
        variants: members.map((m) => ({
          label: m.mark,
          model: m.model,
          kind: m.group === 'Güter' ? 'wagon' : 'coach',
        })),
      },
    ];
  });
}

export const fleetEntries: FleetEntry[] = [
  ...locomotives.map((c): FleetEntry => ({
    id: c.key,
    group: 'locomotives',
    title: c.short,
    subtitle: c.use,
    variants: [{ label: c.short, model: c.model, kind: 'locomotive' }],
  })),
  ...wagonEntries(),
];
