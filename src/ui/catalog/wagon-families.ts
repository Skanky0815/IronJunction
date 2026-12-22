import { coachFamily } from './coach-families';

const freightFamilies = [
  { id: 'freight-pwg', title: 'Pwg', keys: ['pwg', 'bay243'] },
  {
    id: 'bolster-hh',
    title: 'HH',
    alias: 'HH · Drehschemelwagen',
    keys: ['hh', 'hhcab', 'bay339', 'bay339cab'],
  },
  {
    id: 'open-o',
    title: 'O',
    alias: 'O · Offene Güterwagen',
    keys: [
      'bay310',
      'bay310hoch',
      'bay309',
      'bay309cab',
      'bay313',
      'bay313cab',
    ],
  },
  {
    id: 'stake-sml',
    title: 'Sml',
    alias: 'Sml · Rungen- und Schienenwagen',
    keys: [
      'smlpr',
      'smlprcab',
      'sax15',
      'sax15grau',
      'bay356',
      'bay358',
      'sml',
    ],
  },
  { id: 'stake-ru', title: 'Sml (Ru)', keys: ['smlru', 'bay351'] },
];
export const wagonFamily = (key: string) =>
  freightFamilies.find((f) => f.keys.includes(key)) ?? coachFamily(key);
