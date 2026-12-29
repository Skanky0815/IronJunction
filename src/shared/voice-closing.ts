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
    'grete-aalbers': {
      standard: (v) => `Am Fischschuppen ist Schluss.${rest(v, 'standard')}`,
      falkenried: (v) => `Am Fischschuppen is Schluss.${rest(v, 'falkenried')}`,
    },
    'hein-timm': {
      standard: (v) =>
        `Die Bretter sind abgedeckt. Feierabend.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Die Bretter sind abjedeckt. Feierabend.${rest(v, 'falkenried')}`,
    },
    'lotte-wiese': {
      standard: (v) => `Das Lagerbuch ist zu.${rest(v, 'standard')}`,
      falkenried: (v) => `Dit Lagerbuch is zu.${rest(v, 'falkenried')}`,
    },
    'bruno-fast': {
      standard: (v) =>
        `Ich stelle die Verladebrücken ab.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Ick stell die Verladebrücken ab.${rest(v, 'falkenried')}`,
    },
    'johann-bahr': {
      standard: (v) => `Am Kai ruhen die Kräne.${rest(v, 'standard')}`,
      falkenried: (v) => `Am Kai ruhen die Kräne.${rest(v, 'falkenried')}`,
    },
    'minna-seidel': {
      standard: (v) =>
        `Für heute schließe ich die Tore am Ladehof.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Für heute mach ick die Tore am Ladehof zu.${rest(v, 'falkenried')}`,
    },
    'willi-boettcher': {
      standard: (v) => `Hier ist für heute Schluss.${rest(v, 'standard')}`,
      falkenried: (v) => `Hier is für heute Schluss.${rest(v, 'falkenried')}`,
    },
    'paul-ebert': {
      standard: (v) => `Am Güterboden ist Ladeschluss.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Am Jüterboden is Ladeschluss.${rest(v, 'falkenried')}`,
    },
    'frieda-noack': {
      standard: (v) =>
        `An der Freiladerampe stehen die Schaufeln in der Ecke.${rest(v, 'standard')}`,
      falkenried: (v) =>
        `Anne Freiladerampe stehn die Schippen inne Ecke.${rest(v, 'falkenried')}`,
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
