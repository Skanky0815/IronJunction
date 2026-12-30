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

export const WAGON_TYPES: WagonType[] = [
  marked(goods('g', 'G 10', ['g'], ['Stückgut'])),
  goods('gml', 'Gml', ['gml', 'gmlcab'], ['Stückgut']),
  marked(goods('iic13', 'II c 13', ['iic13'], ['Stückgut'])),
  goods(
    'a6-a7',
    'A6 und A7',
    ['omku', 'kr'],
    ['Kohle', 'Kohle', 'Kalk', 'Kalk'],
  ),
  goods('kessel', 'P · Kesselwagen', ['kessel'], ['Petroleum']),
  goods('nm', 'Nm · Kühlwagen', ['nm'], ['Seefisch']),
  goods('v', 'V · Verschlagwagen A8', ['v', 'vcab'], ['Schafe']),
  goods(
    'x',
    'X · Arbeitswagen',
    ['xcab', 'x', 'xplatform'],
    ['Schwellen', 'Schotter', 'Bahnmaterial'],
  ),
  goods('ot', 'Ot · Kohlentrichterwagen', ['ot'], ['Schotter']),
  goods('fischwagen', 'Fischwagen', ['fischwagen'], ['Seefisch']),
  marked(goods('pfw', 'Gnfwl', ['pfw'], ['Pferde'])),
  goods('omk', 'Omk', ['omk'], ['Schotter', 'Kohle']),
  goods('ommk', 'Ommk / Otmmk', ['ommk', 'otmmk'], ['Kohle', 'Koks', 'Erz']),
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
  goods('ssml', 'SSml', ['ssml'], ['Schnittholz']),
  goods('hrz', 'Hrz · Bayern Blatt 339', ['bay339', 'bay339cab'], ['Rundholz']),
  goods('hrmz', 'Hrmz', ['hh', 'hhcab'], ['Rundholz']),
  goods('pw', 'Pw und Pwg', ['pw', 'pwg', 'bay243'], ['Gepäck']),
  coaches(
    'abteilwagen',
    'Abteilwagen',
    ['c3', 'b3', 'd3', 'ab3', 'bc3'],
    'T 11',
  ),
  coaches(
    'regional-drei',
    'Dreiachsige Durchgangswagen',
    ['pr1184', 'bay1270'],
    'T 11',
  ),
  coaches('pw3', 'Pw3', ['pw3'], 'T 11', ['Gepäck']),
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
    ['ab4u', 'ab6u', 'wl6u', 'b4u', 'bc4u', 'c4u'],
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
];
