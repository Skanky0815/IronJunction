import type { Dialect, LineTable, Vars } from './voice-types';
import { countWord } from './voice-types';

const rest = (v: Vars, d: Dialect) => {
  const n = Number(v.count);
  if (!n) return '';
  const word =
    n === 1
      ? d === 'standard'
        ? 'den einen'
        : 'den eenen'
      : `die ${countWord(n, d)}`;
  const wagons = n === 1 ? 'Wagen' : 'restlichen Wagen';
  return d === 'standard'
    ? ` ${word[0].toUpperCase()}${word.slice(1)} ${wagons} nehmen wir morgen ran.`
    : ` ${word[0].toUpperCase()}${word.slice(1)} ${wagons} nehm wa morgen ran.`;
};

export const CLOSING_LINES: LineTable = {
  'closing-time': {
    'willi-boettcher': {
      standard: (v) => `Hier ist für heute Schluss.${rest(v, 'standard')}`,
      falkenried: (v) => `Hier is für heute Schluss.${rest(v, 'falkenried')}`,
    },
    'paul-ebert': {
      standard: (v) => `Am Güterboden ist Ladeschluss.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Am Jüterboden is Ladeschluss.${rest(v, 'falkenried')}`,
    },
    'emil-kroll': {
      standard: (v) =>
        `Die Schotterverladung ruht bis morgen früh.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Die Schotterverladung ruht bis morjen früh.${rest(v, 'falkenried')}`,
    },
    'maenne-schulze': {
      standard: (v) =>
        `Kohlewagen entladen wir morgen wieder.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Kohlewagen entladen wa morjen wieder.${rest(v, 'falkenried')}`,
    },
    '*': {
      standard: (v) => `${v.site}: Feierabend für heute.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `${v.site}: Feierabend für heute.${rest(v, 'falkenried')}`,
    },
  },
};
