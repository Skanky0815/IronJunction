import { PW4_LENGTH, PW4_BOGIE, PW4_TEMPLATES } from '../shared/pw4-templates';
import type { WagonClass } from './wagon-classes';
export const pw4Wagons: WagonClass[] = Object.entries(PW4_TEMPLATES).map(
  ([key, spec]) => ({
    key,
    mark: spec.mark,
    name: spec.name,
    model: `${spec.mark} · ${spec.name}`,
    group: 'Person',
    shape: 'van',
    since: spec.since,
    pattern: spec.pattern,
    axles: 4,
    length: PW4_LENGTH,
    bogieBase: PW4_BOGIE * 2,
    axleBase: 2.5,
    weight: 32.5,
    capacity: 10,
    loads: ['Reisegepäck', 'Expressgut'],
    info:
      spec.variant === 'gangway'
        ? 'Preußischer Drehgestell-Gepäckwagen mit mittiger Zugführerkanzel und Faltenbalgübergängen. Im D-Zug hinter der P8; eigene Wagen ohne Gepäckaufträge.'
        : 'Preußischer Drehgestell-Gepäckwagen mit mittiger Zugführerkanzel, ohne Übergänge. Genaue Bauart und Datierung der Spielausführung sind vorläufig; eigene Wagen ohne Gepäckaufträge.',
    assumed: [
      'Eigengewicht',
      'Ladegewicht',
      'Drehzapfenabstand',
      ...(spec.variant === 'plain' ? ['Gebaut ab', 'Baumuster'] : []),
    ],
  }),
);
