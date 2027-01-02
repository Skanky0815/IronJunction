import { rostockKeys } from '../../shared/rostock-tank';
import { privateKeys } from '../../shared/private-wagons';
import { saxNKeys } from '../../shared/saxon-n';
import { a1Keys } from '../../shared/saxon-a1';
import { saxA7Keys } from '../../shared/saxon-a7';
import { a10Keys } from '../../shared/saxon-a10';
import { saxA6Keys } from '../../shared/saxon-a6';
import { saxA8Keys } from '../../shared/saxon-a8';
import { saxonTankKeys } from '../../shared/saxon-tanks';
import { coachFamily } from './coach-families';

const freightFamilies = [
  {
    id: 'bay-gl',
    title: 'Gl',
    alias: 'Gl · Bayern Blatt 258',
    keys: ['bay258', 'bay258cab'],
  },
  {
    id: 'bay-vo',
    title: 'VOmz',
    alias: 'VO · Großviehwagen Blatt 301',
    keys: ['bay301', 'bay301cab'],
  },
  {
    id: 'el-gci',
    title: 'Gci',
    alias: 'Fakultativwagen · Skizze 70',
    keys: ['elDietrich', 'elMan'],
  },
  {
    id: 'el-talbot',
    title: 'Talbot',
    alias: 'E.L. · Talbot-Erzwagen Omt und OOmt(u)',
    keys: ['el425', 'el449'],
  },
  {
    id: 'el-oqr',
    title: 'Oqr',
    alias: 'Oqr · E.L. Skizze 129',
    keys: ['eloqr', 'eloqrcab'],
  },
  {
    id: 'covered-gm',
    title: 'Gm',
    alias: 'Gm · Gedeckter Wagen',
    keys: ['elgm', 'elgmcab', 'mffeg', 'mffegcab'],
  },
  {
    id: 'insulated-n',
    title: 'N',
    alias: 'N · Wärmeschutzwagen',
    keys: [...saxNKeys, 'mffen', 'mffencab'],
  },
  { id: 'open-a1', title: 'Omk', alias: 'Omk · A1', keys: a1Keys },
  { id: 'lime-a7', title: 'Kr', alias: 'Km · A7', keys: ['kr', ...saxA7Keys] },
  { id: 'coal-a10', title: 'Ommk', alias: 'Ommk(u) · A10', keys: a10Keys },
  {
    id: 'coal-a6',
    title: 'Omk[u]',
    alias: 'Omk(u) · A6',
    keys: ['omku', ...saxA6Keys],
  },
  {
    id: 'a8',
    title: 'V',
    alias: 'V · A8 · Venmz',
    keys: ['v', 'vcab', 'goe16614'],
  },
  {
    id: 'saxon-vemgz',
    title: 'Vemgz',
    alias: 'Vemgz · Verschlagwagen',
    keys: [...saxA8Keys],
  },
  {
    id: 'rail-ssml',
    title: 'SSml',
    alias: 'SSml · Schienenwagen',
    keys: ['ssml', 'saxSsml27', 'saxSsml53'],
  },
  {
    id: 'tank-p',
    title: 'P',
    alias: 'P · Kesselwagen',
    keys: ['kessel', ...saxonTankKeys, ...rostockKeys, ...privateKeys],
  },
  {
    id: 'covered-g',
    title: 'G',
    keys: [
      'sax322',
      'sax322cab',
      'sax316',
      'sax316cab',
      'sax316gm98',
      'sax316gm00',
      'sax316gm',
      'sax316gmcab',
    ],
  },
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
      'seg',
      'segcab',
      'sax416',
      'sax447',
      'sax416cab',
      'sax447cab',
      'sax484',
      'sax484cab',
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
      'saxRm12',
      'saxRm18',
      'bay356',
      'bay358',
      'sml',
    ],
  },
  { id: 'stake-ru', title: 'Sml (Ru)', keys: ['smlru', 'bay351'] },
];
export const wagonFamily = (key: string) =>
  freightFamilies.find((f) => f.keys.includes(key)) ?? coachFamily(key);
