import type { HandbookSignal } from '../../rendering/handbook-signal-model';

export type SignalExample = {
  title: string;
  description: string;
  states: { label: string; caption: string; model: HandbookSignal }[];
};

export const signalExamples: SignalExample[] = [
  {
    title: 'Hauptsignal',
    description:
      'Der Flügel gibt die Zugfahrt frei. Für den abzweigenden Fahrweg zeigt der zweite Flügel Langsamfahrt an.',
    states: [
      {
        label: 'Halt',
        caption: 'Hp 0 · Halt',
        model: { kind: 'semaphore', arms: 2, aspect: 'halt' },
      },
      {
        label: 'Fahrt',
        caption: 'Hp 1 · Fahrt',
        model: { kind: 'semaphore', arms: 2, aspect: 'proceed' },
      },
      {
        label: 'Langsamfahrt',
        caption: 'Hp 2 · Langsamfahrt',
        model: { kind: 'semaphore', arms: 2, aspect: 'diverging' },
      },
    ],
  },
  {
    title: 'Vorsignal',
    description:
      'Die gelbe Scheibe kündigt das nächste Hauptsignal an. Bei freier Fahrt klappt sie nach hinten.',
    states: [
      {
        label: 'Halt erwarten',
        caption: 'Halt erwarten',
        model: { kind: 'distant', clear: false },
      },
      {
        label: 'Fahrt erwarten',
        caption: 'Fahrt erwarten',
        model: { kind: 'distant', clear: true },
      },
    ],
  },
  {
    title: 'Gleissperrsignal',
    description:
      'Beim Rangieren wird das Fahrverbot hier aufgehoben. Das Hauptsignal darf dabei weiter auf Halt stehen.',
    states: [
      {
        label: 'Halt',
        caption: 'Halt',
        model: { kind: 'ground', variant: 'mast', clear: false },
      },
      {
        label: 'Freigeben',
        caption: 'Fahrverbot aufgehoben',
        model: { kind: 'ground', variant: 'mast', clear: true },
      },
    ],
  },
];
