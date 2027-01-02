import { rostockKeys } from '../shared/rostock-tank';
import { prussianKeys } from '../shared/prussian-three-axle';
import { privateWagons } from '../shared/private-wagons';
import { saxonTankKeys } from '../shared/saxon-tanks';
import { nmKeys } from '../shared/saxon-n';
import { saxA1Keys } from '../shared/saxon-a1';
import { saxA7Keys } from '../shared/saxon-a7';
import { a10Keys } from '../shared/saxon-a10';
import { saxA6Keys } from '../shared/saxon-a6';
import { earlyKeys } from '../shared/wue-early';
import { badenKeys } from '../shared/baden-local';
import {
  prCompartment,
  prCompartmentKeys,
  prLocalKeys,
  prVan,
} from '../shared/pr-local';
export type WagonLocomotive = 'T 3' | 'T 11' | 'P 8';

export type WagonType = {
  key: string;
  name: string;
  classes: string[];
  locomotive: WagonLocomotive;
  cargo: string[];
  e2e?: true;
};

const goods = (
  key: string,
  name: string,
  classes: string[],
  cargo: string[],
): WagonType => ({ key, name, classes, locomotive: 'T 3', cargo });

const coaches = (
  key: string,
  name: string,
  classes: string[],
  locomotive: WagonLocomotive,
  cargo = ['Reisende'],
): WagonType => ({ key, name, classes, locomotive, cargo });

const marked = (type: WagonType): WagonType => ({ ...type, e2e: true });

const regionalTypes = [
  goods('eloqr', 'Oqr · E.L.', ['eloqr', 'eloqrcab'], ['Kohle']),
  goods('el-talbot', 'Talbot · E.L.', ['el425', 'el449'], ['Eisenerz']),
  goods('goe16614', 'Venmz · Oldenburg', ['goe16614'], ['Kleinvieh']),
  goods('mffe4920', 'X · Mecklenburg', ['mffe4920'], ['Schotter']),
  goods('el-man', 'Gci · MAN', ['elMan'], ['Stückgut']),
  coaches('el-dietrich', 'Gci · de Dietrich', ['elDietrich'], 'T 11'),
  coaches('el-abteil', 'AB3 und D3 · E.L.', ['el065', 'el069', 'el073'], 'P 8'),
  coaches('el-abbu', 'ABBü · E.L.', ['elAbb97'], 'P 8'),
  coaches('el-ppu', 'PPü · E.L.', ['elPp04'], 'P 8', ['Gepäck']),
  coaches('old-c', 'C · Oldenburg', ['oldC'], 'T 11'),
  coaches('old-abc', 'ABC4ü · Oldenburg', ['oldABC'], 'P 8'),
  coaches('old-salon', 'Salon3 · Oldenburg', ['old90', 'old91'], 'P 8'),
  coaches('old-post', 'PwPost · Oldenburg', ['oldPost'], 'T 11', ['Post']),
];
export const WAGON_TYPES: WagonType[] = [
  marked(goods('g', 'G 10', ['g'], ['Stückgut'])),
  goods('gml', 'Gml', ['gml', 'gmlcab'], ['Stückgut']),
  marked(goods('iic13', 'II c 13', ['iic13'], ['Stückgut'])),
  goods(
    'a6-a7',
    'A6 und A7',
    ['omku', ...saxA6Keys, 'kr'],
    ['Kohle', 'Kohle', 'Schotter', 'Kohle', 'Kalk', 'Kalk'],
  ),
  goods('saxkm', 'Km · A7', saxA7Keys, ['Gebrannter Kalk']),
  goods(
    'kessel',
    'P · Kesselwagen',
    ['kessel', ...saxonTankKeys, ...rostockKeys],
    ['Petroleum'],
  ),
  goods(
    'bayp',
    'P · Bayern · Bassinwagen',
    privateWagons.filter((t) => t.cargo === 'Spiritus').map((t) => t.key),
    ['Spiritus'],
  ),
  goods(
    'topf',
    'P · Bayern und Pfalz · Topfwagen',
    privateWagons.filter((t) => t.cargo === 'Säure').map((t) => t.key),
    ['Säure'],
  ),
  goods('bay-nmi', 'Nmi · Blatt 278 I', ['bayNmi'], ['Stückgut']),
  coaches('bay-cig', 'Cig Bay 96 · Blatt 278 II', ['bayCig'], 'T 11'),
  goods(
    'bay258',
    'Gl · Blatt 258',
    ['bay258', 'bay258cab'],
    ['Stückgut', 'Getreidesäcke'],
  ),
  goods(
    'mffeg',
    'Gm · Mecklenburg II d 8',
    ['mffeg', 'mffegcab'],
    ['Stückgut', 'Kartoffeln', 'Getreidesäcke'],
  ),
  goods(
    'mffen',
    'N · Mecklenburg Wärmeschutzwagen',
    ['mffen', 'mffencab'],
    ['Rohmilch', 'Seefisch'],
  ),
  goods('bay301', 'VO · Blatt 301', ['bay301', 'bay301cab'], ['Vieh']),
  goods('bay-nwl', 'Nwl · Blatt 280', ['bayNwl'], ['Stückgut']),
  goods('gk372', 'Gk · Milchwagen', ['gk372'], ['Rohmilch']),
  goods('nm276', 'Nm · Lüftungswagen', ['nm276'], ['Rohmilch']),
  goods('nm', 'Nm · Kühlwagen', nmKeys, ['Seefisch']),
  goods('feld7249', 'BI · Dresden', ['feld7249'], ['Bier']),
  goods(
    'v',
    'V · Verschlagwagen A8',
    ['v', 'vcab', 'saxV86', 'saxV87'],
    ['Vieh'],
  ),
  goods(
    'x',
    'X · Arbeitswagen',
    ['xcab', 'x', 'xplatform'],
    ['Schwellen', 'Schotter', 'Bahnmaterial'],
  ),
  goods(
    'seg',
    'O · Baden Kaiserstuhlbahn',
    ['seg', 'segcab'],
    ['Kohle', 'Kohle'],
  ),
  goods(
    'sax447',
    'O2 · Sachsen 447',
    ['sax447', 'sax447cab'],
    ['Kohle', 'Kohle'],
  ),
  goods(
    'sax484',
    'Kokswagen · Sachsen 484',
    ['sax484', 'sax484cab'],
    ['Koks', 'Koks'],
  ),
  goods(
    'sax349',
    'G · Sachsen 349',
    ['sax349', 'sax349cab'],
    ['Stückgut', 'Getreidesäcke'],
  ),
  goods(
    'elgm',
    'Gm · Elsaß-Lothringen',
    ['elgm', 'elgmcab'],
    ['Stückgut', 'Getreidesäcke'],
  ),
  goods(
    'saxgm',
    'Gm · Sachsen',
    ['sax316gm98', 'sax316gm00', 'sax316gm', 'sax316gmcab'],
    ['Stückgut', 'Getreidesäcke'],
  ),
  goods(
    'sax316',
    'G3 · Sachsen 316',
    ['sax316', 'sax316cab'],
    ['Stückgut', 'Getreidesäcke'],
  ),
  goods(
    'sax416',
    'O3 · Sachsen 416',
    ['sax416', 'sax416cab'],
    ['Kohle', 'Kohle'],
  ),
  goods(
    'sax322',
    'G2 · Sachsen 322',
    ['sax322', 'sax322cab'],
    ['Stückgut', 'Getreidesäcke'],
  ),
  goods('ot', 'Ot · Kohlentrichterwagen', ['ot'], ['Schotter']),
  goods('fischwagen', 'Fischwagen', ['fischwagen'], ['Seefisch']),
  marked(goods('pfw', 'Gnfwl', ['pfw'], ['Pferde'])),
  goods('saxomk', 'Omk · Sachsen', saxA1Keys, ['Kohle', 'Schotter']),
  goods('omk', 'Omk', ['omk'], ['Schotter', 'Kohle']),
  goods(
    'ommk',
    'Ommk / Otmmk',
    [...a10Keys, 'otmmk'],
    ['Kohle', 'Koks', 'Kohle', 'Schotter', 'Erz'],
  ),
  goods('smlru', 'Sml (Ru)', ['smlru'], ['Rundholz', 'Schnittholz']),
  goods(
    'o',
    'O / Oc · Bayern Blatt 309, 310 und 313',
    ['bay310', 'bay310hoch', 'bay309', 'bay309cab', 'bay313', 'bay313cab'],
    ['Schotter', 'Kohle', 'Schotter', 'Kohle', 'Kohle', 'Kohle'],
  ),
  goods(
    'flachwagen',
    'II d 5, A11, sächsische und bayerische Flachwagen',
    [
      'smlpr',
      'smlprcab',
      'sml',
      'sax15',
      'sax15grau',
      'bay349',
      'bay358',
      'bay356',
      'bay351',
    ],
    [
      'Rundholz',
      'Schnittholz',
      'Schnittholz',
      'Schnittholz',
      'Rundholz',
      'Rundholz',
      'Schnittholz',
      'Rundholz',
      'Schnittholz',
    ],
  ),
  goods(
    'saxrm',
    'Rm · Sachsen',
    ['saxRm12', 'saxRm18'],
    ['Rundholz', 'Schnittholz'],
  ),
  goods('ssml', 'SSml', ['ssml', 'saxSsml27', 'saxSsml53'], ['Schnittholz']),
  goods('hrz', 'Hrz · Bayern Blatt 339', ['bay339', 'bay339cab'], ['Rundholz']),
  goods('hrmz', 'Hrmz', ['hh', 'hhcab'], ['Rundholz']),
  goods('pw', 'Pw und Pwg', ['pw', 'pwg', 'bay243'], ['Gepäck']),
  coaches(
    'abteilwagen',
    'Abteilwagen',
    ['c3', 'b3', 'd3', 'ab3', 'bc3', 'mffec3'],
    'T 11',
  ),
  coaches(
    'regional-drei',
    'Dreiachsige Durchgangswagen',
    [...prussianKeys, 'mffed3i', 'bay1270'],
    'T 11',
  ),
  coaches('pw3', 'Pw3', ['pw3', 'mffepw3'], 'T 11', ['Gepäck']),
  coaches('post', 'Post', ['post'], 'T 11', ['Post']),
  coaches('post4u', 'Post4ü', ['post4u'], 'P 8', ['Post']),
  coaches('pwpost', 'PwPost', ['pwpost'], 'T 11', ['Post']),
  coaches(
    'cc',
    'CC, BCC, BB, ABC4 und AB4',
    [
      'cc',
      'abc4',
      'ab4',
      'bcc05',
      'bcc07',
      'cc04',
      'cc06',
      'cc12',
      'cc12a',
      'cc18',
      'bb18',
    ],
    'P 8',
  ),
  coaches(
    'sax-abteil',
    'Sächsische Abteilwagen',
    [
      'sax3322',
      'saxOne',
      'saxBC',
      'saxAB',
      'saxC13',
      'saxC95',
      'saxBC01',
      'saxBC97',
      'saxAB97',
    ],
    'P 8',
  ),
  coaches(
    'd-zug',
    'D-Zugwagen',
    [
      'ab4u',
      'ab6u',
      'wl6u',
      'wr4u',
      'wr6u',
      'ciwl1868',
      'ciwl1180',
      'b4u',
      'bc4u',
      'c4u',
    ],
    'P 8',
  ),
  coaches(
    'sax-schnellzug',
    'Sächsische Schnellzugwagen',
    [
      'sax09',
      'sax10',
      'sax503',
      'sax122',
      'sax250',
      'sax1808',
      'sax64',
      'sax1047',
      'sax24',
      'sax959',
      'sax961',
    ],
    'P 8',
  ),
  coaches(
    'bay-schnellzug',
    'Bayerische Schnellzugwagen',
    ['bay01', 'bay08', 'bay11'],
    'P 8',
  ),
  coaches('bad-dzug', 'Badische Schnellzugwagen', ['badAB07', 'badC07'], 'P 8'),
  coaches('bad-gepaeck', 'PPü 06', ['badPw06'], 'P 8', ['Gepäck']),
  coaches(
    'bay-lokal',
    'Bayerische Lokalbahnwagen',
    ['bcl05', 'cl06a', 'cl06b'],
    'T 11',
  ),
  coaches(
    'wue-lokal',
    'Württembergische Durchgangswagen',
    ['ci05', 'di08', 'wueE', 'wueE4', 'wueBC39', 'wueC72', ...earlyKeys],
    'T 11',
  ),
  coaches('wue-gep', 'GEP 13', ['wueGep'], 'T 11', ['Expressgut']),
  coaches(
    'sax-summer',
    'Sächsische Sommerwagen',
    ['saxSummer', 'saxFourth'],
    'T 11',
  ),
  coaches('bad-lokal', 'Badische Durchgangswagen', badenKeys, 'T 11'),
  coaches('pr-abteil', 'Preußische Abteilwagen', prCompartmentKeys, 'T 11'),
  coaches(
    'pr-lokal',
    'Preußische Durchgangswagen',
    prLocalKeys.filter((key) => !prVan(key) && !prCompartment(key)),
    'T 11',
  ),
  coaches(
    'pr-gep',
    'Preußische Post- und Gepäckwagen',
    ['prPPost86', 'prPwi99'],
    'T 11',
    ['Post', 'Expressgut'],
  ),
  coaches('gwl', 'GwL Bay 96', ['gwl'], 'T 11', ['Expressgut']),
  coaches('pwpostl', 'PwPostL Bay 06', ['pwpostl'], 'T 11', ['Post']),
  coaches('bay-gepaeck', 'Pw4ü Bay 06', ['bay06'], 'P 8', ['Gepäck']),
  coaches('pw4', 'Pw4ü und Pw4', ['pw4u', 'pw4', 'sax241a', 'sax241b'], 'P 8', [
    'Gepäck',
  ]),
  ...regionalTypes,
];
