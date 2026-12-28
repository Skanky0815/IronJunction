import { saxBaggage, saxLateBaggage } from '../shared/sax-baggage';
import { PW4_LENGTH, PW4_BOGIE, PW4_TEMPLATES } from '../shared/pw4-templates';
import type { WagonDraft } from './wagon-classes';
export const pw4Wagons: WagonDraft[] = Object.entries(PW4_TEMPLATES).map(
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

const sax07: WagonDraft = {
  key: 'sax241a',
  mark: 'Pw4ü',
  name: 'Sächsischer Schnellzug-Gepäckwagen Sa 07',
  model: saxBaggage.model,
  group: 'Person',
  shape: 'van',
  since: 1907,
  pattern: 'Sachsen · Lfd. Nr. 241a',
  axles: 4,
  length: saxBaggage.length,
  bogieBase: 2 * saxBaggage.pivot,
  axleBase: 2.5,
  weight: 32.5,
  capacity: 10,
  loads: ['Reisegepäck', 'Expressgut'],
  info: 'Sächsischer Gepäckwagen mit Faltenbälgen und zwei Gepäckräumen beiderseits des Zugführerabteils. Eigene Wagen ohne Gepäckaufträge.',
  assumed: ['Eigengewicht', 'Ladegewicht', 'Höchstgeschwindigkeit'],
};
pw4Wagons.push(sax07, {
  ...sax07,
  key: 'sax241b',
  name: 'Sächsischer Schnellzug-Gepäckwagen Sa 18',
  model: saxLateBaggage.model,
  since: 1918,
  pattern: 'Sachsen · Lfd. Nr. 241b',
  info: 'Sächsischer Gepäckwagen mit Faltenbälgen, Zugführerabteil am Wagenende und durchgehendem Gepäckraum. Eigene Wagen ohne Gepäckaufträge.',
});
