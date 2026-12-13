import type { LineTable } from './voice-types';

export const SERVICE_LINES = {
  'service-deslag': {
    '*': {
      standard: () => 'Entschlacken fertig. Der Aschkasten ist leer.',
      falkenried: () => 'Entschlackt, Chef. Der Aschkasten is leer.',
    },
  },
  'service-water': {
    '*': {
      standard: () => 'Wasser gefasst. Der Wasserkasten ist voll.',
      falkenried: () => 'Wasser is drin. Der Wasserkasten is voll.',
    },
  },
  'service-coal': {
    '*': {
      standard: (v) =>
        v.partial === '1'
          ? 'Die Kohle im Bansen hat nicht gereicht. Der Kohlenkasten ist nicht voll.'
          : 'Bekohlung fertig. Der Kohlenkasten ist voll.',
      falkenried: (v) =>
        v.partial === '1'
          ? 'Die Kohle aus dem Bansen hat nich für den vollen Kasten jereicht.'
          : 'Kohle is drin, der Kasten is voll.',
    },
  },
  'service-sand': {
    '*': {
      standard: (v) =>
        v.partial === '1'
          ? 'Das Sandlager ist leer. Der Sandbehälter ist nicht voll.'
          : 'Besandung fertig. Der Sandbehälter ist voll.',
      falkenried: (v) =>
        v.partial === '1'
          ? 'Sandlager is leer. Ganz voll hab ick den Behälter nich jekriegt.'
          : 'Sand is drin, der Behälter is voll.',
    },
  },
  'service-repair': {
    '*': {
      standard: (v) =>
        v.maintenance === '1'
          ? 'Wartung und Reparatur sind fertig. Meine Maschine ist wieder einsatzbereit.'
          : 'Reparatur fertig. Meine Maschine ist wieder einsatzbereit.',
      falkenried: (v) =>
        v.maintenance === '1'
          ? 'Wartung und Reparatur erledigt. Meine Maschine is wieder flott.'
          : 'Reparatur erledigt. Meine Maschine is wieder flott.',
    },
  },
  'service-smokebox': {
    '*': {
      standard: (v) =>
        v.maintenance === '1'
          ? 'Die Rauchkammer ist sauber. Wartung und Reparatur sind abgeschlossen.'
          : 'Die Rauchkammer ist sauber. Die Reparatur ist abgeschlossen.',
      falkenried: (v) =>
        v.maintenance === '1'
          ? 'Rauchkammer is sauber, Wartung und Reparatur sind erledigt.'
          : 'Rauchkammer is sauber, Reparatur is erledigt.',
    },
  },
} satisfies LineTable;
