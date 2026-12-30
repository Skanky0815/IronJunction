import type { LineTable } from './voice-types';

const WARNINGS: Record<string, [string, string]> = {
  water: [
    'Der Wasserkasten ist fast leer. Ich brauche bald einen Wasserkran.',
    'Der Wasserkasten is fast leer, Chef. Ick brauch bald een Kran.',
  ],
  empty: [
    'Der Wasserkasten ist leer. Der Kessel reicht noch 300 m, dann ist Schluss.',
    'Kasten is leer, Chef. Der Kessel reicht noch 300 m, dann is Schluss.',
  ],
  slag: [
    'Der Rost verschlackt. Sie zieht schlechter, ich muss zur Schlackengrube.',
    'Der Rost is voller Schlacke. Se zieht schlechter, ick muss zur Grube.',
  ],
  smokebox: [
    'Die Rauchkammer ist fast voll. Sie zieht schlechter und muss gereinigt werden.',
    'Die Rauchkammer is fast voll. Se zieht schlechter, da muss wer ran.',
  ],
  impact: [
    'Zu schnell! Da vorn ist Schluss. Bremsen!',
    'Zu schnell, Chef! Da vorn is Schluss. Bremsen!',
  ],
  shock: [
    'Das war ein harter Stoß. Bitte unter 5 km/h auflaufen lassen.',
    'Dit hat jerumst, Chef! Unter 5 km/h ranfahren, bitte.',
  ],
  cylinder: [
    'Es schlägt im Zylinder! Da steht Wasser drin. Vor dem Anfahren die Hähne öffnen.',
    'Et schlägt im Zylinder, Chef! Vorm Anfahren immer die Hähne uff.',
  ],
};

export const SERVICE_LINES = {
  'engine-warning': {
    '*': {
      standard: (v) => WARNINGS[v.kind]?.[0] ?? '',
      falkenried: (v) => WARNINGS[v.kind]?.[1] ?? '',
    },
  },
  'engine-dead': {
    '*': {
      standard: () =>
        'Kein Wasser mehr. Ich habe das Feuer gelöscht, der Kessel ist heil. Schickt mir eine Abschlepplok.',
      falkenried: () =>
        'Keen Wasser mehr, Chef. Feuer is aus, der Kessel is heil. Schickt mir ne Abschlepplok.',
    },
  },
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
      standard: () => 'Die Rauchkammer ist sauber.',
      falkenried: () => 'Rauchkammer is sauber, Chef.',
    },
  },
} satisfies LineTable;
