import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import type { CorridorCoachKey } from '../shared/corridor-coach-templates';
import type { WagonDraft } from './wagon-classes';

export const corridorWagons: WagonDraft[] = (
  Object.keys(CORRIDOR_COACH_TEMPLATES) as CorridorCoachKey[]
).map((key) => {
  const spec = CORRIDOR_COACH_TEMPLATES[key];
  return {
    ...spec,
    key,
    group: 'Person',
    shape: 'corridor',
    axles: key === 'ab6u' || key === 'wl6u' || key === 'wr6u' ? 6 : 4,
    model: `${spec.mark} · ${spec.name}`,
    capacity: 0,
    loads:
      key === 'ciwl1180'
        ? ['Post', 'Reisegepäck']
        : key === 'ciwl1868'
          ? ['Schlafplätze']
          : key === 'wr4u' || key === 'wr6u'
            ? ['Speiseraum']
            : ['Reisende'],
  };
});
