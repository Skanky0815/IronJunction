import {
  isAdditionalPrussian,
  prussianAdditions,
} from '../../shared/prussian-three-axle';
import { privateWagon } from '../../shared/private-wagons';
import { a2Number, a2Regions, a2Variant } from '../../shared/a2';
import { summerCar } from '../../shared/saxon-summer';
import { saxA7Style } from '../../shared/saxon-a7';
import { saxA10Style } from '../../shared/saxon-a10';
import { shortWagonKeys, saxA6Style } from '../../shared/saxon-a6';
import { isPrussianCc } from '../../shared/coach-templates';
import { earlyCar } from '../../shared/wue-early';
import { bay310Style, saxonStyle } from '../../shared/flat-wagon-variants';
import { workVariant } from '../../shared/work-wagon-variants';
import { railwayCodes, railways } from '../../shared/railways';
import {
  wagonClass,
  wagonClasses,
  type WagonClass,
} from '../../simulation/wagon-classes';
import { wagonFamily } from './wagon-families';

export const normalize = (text: string) =>
  text
    .toLocaleLowerCase('de')
    .replace(/×/g, 'x')
    .replace(/[\s.·()-]+/g, '');

function mark(c: WagonClass) {
  if (earlyCar(c.key)) return c.model;
  if (c.key === 'wueBC39' || c.key === 'wueC72') return c.model;
  return c.mark.split(' Bay ')[0];
}

function heading(c: WagonClass) {
  if (summerCar(c.key)) return 'Cigd Sa 94';
  if (c.group === 'Person') return mark(c);
  return wagonFamily(c.key)?.title ?? c.mark;
}

function saxonCompartment(c: WagonClass) {
  if (c.key === 'saxC95') return 'Sachsen · 1895 · III. Klasse';
  if (c.key === 'saxBC01') return 'Sachsen · 1901 · II./III. Klasse';
  if (c.key === 'saxAB97') return 'Sachsen · B4 Sa 97 · I./II. Klasse';
  if (c.key === 'saxBC97') return 'Sachsen · BC4 Sa 97 · II./III. Klasse';
  if (c.key === 'saxBC') return 'Sachsen · BC4 Sa 13 · II./III. Klasse';
  if (c.key === 'saxAB') return 'Sachsen · B4 Sa 11 · I./II. Klasse';
  if (c.key === 'saxC13') return 'Sachsen · neun Abteile · III. Klasse';
  if (c.key === 'sax3322')
    return 'Sachsen · 141a · zwei Zwischenabteile · III. Klasse';
  if (c.key === 'saxOne')
    return 'Sachsen · 141a · ein Zwischenabteil · III. Klasse';
}
function badCoach(c: WagonClass) {
  if (c.key === 'elPp04') return 'E.L. · PPü 1904 · Skizze 141 a';
  if (['oldPost', 'oldC', 'oldABC', 'old90', 'old91'].includes(c.key))
    return 'Oldenburg · ' + c.pattern;
  if (c.key === 'elAbb97') return 'E.L. · ABBü 1897 · I./II. Klasse';
  if (c.key === 'badPw06') return 'Baden · PPü 06 · Blatt 113';
  if (c.key === 'badAB07') return 'Baden · ABBü 07 · I./II. Klasse';
  if (c.key === 'badC07') return 'Baden · CCü 07 · III. Klasse';
}
function coach(c: WagonClass) {
  if (c.key === 'el073') return 'E.L. · de Dietrich 1907 · IV. Klasse';
  if (c.key === 'el065' || c.key === 'el069')
    return c.pattern + ' · Gastell ' + c.since + ' · I./II. Klasse';
  const bad = badCoach(c);
  if (bad) return bad;
  if (c.key === 'bb18') return 'Preußen · B4 Pr 18 · II. Klasse';
  if (isPrussianCc(c.key))
    return 'Preußen · C4 Pr ' + c.key.slice(2) + ' · III. Klasse';
  if (c.key === 'bcc05' || c.key === 'bcc07')
    return 'Preußen · BC4 Pr ' + c.key.slice(-2) + ' · II./III. Klasse';
  const saxon = saxonCompartment(c);
  if (saxon) return saxon;
  if (isAdditionalPrussian(c.key))
    return c.pattern + ' · ' + prussianAdditions[c.key].grade + ' Klasse';
  if (c.key === 'pr1184') return 'Preußen · Ic3 · II./III. Klasse';
  if (c.key === 'bay1270') return 'Bayern · Blatt 65 · I./II. Klasse';
  return corridorLabel(c);
}
function corridorLabel(c: WagonClass) {
  if (c.key === 'saxSummer') return 'III. Klasse · Sommerbetrieb ab 1898';
  if (c.key === 'saxFourth') return 'IV. Klasse · Umbau mit Dampfheizung';
  if (c.key === 'sax961')
    return 'Görlitz 1904 · Mitteleinstieg · elektrische Beleuchtung';
  if (c.key === 'sax959')
    return 'Görlitz 1903 · I.–III. Klasse mit Mitteleinstieg';
  if (c.key === 'sax24') return 'Görlitz 1901 · Gesellschaftswagen I. Klasse';
  if (c.key === 'sax1047')
    return 'Görlitz 1914 · II./III. Klasse mit Schlafabteilung';
  if (c.key === 'sax64') return 'Görlitz 1913 · I./II. Klasse';
  if (c.key === 'sax1808') return 'Sachsen · C4ü Sa 07 · III. Klasse';
  if (c.key === 'sax250') return 'Sachsen 1896 · Vierachser mit Oberlicht';
  if (c.key === 'sax122') return 'Görlitz 1894 · Dreiachser mit Doppelfenstern';
  if (c.key === 'sax503') return 'Sachsen · Dreiachser mit Oberlicht';
  if (c.key === 'sax10') return 'Sachsen um 1910 · I.–III. Klasse';
  if (c.key === 'sax09') return 'Görlitz 1909 · I./II. Klasse';
  if (c.key === 'pw4') return 'ohne Faltenbalg';
  if (c.key === 'sax241b') return 'Sa 18 · Lfd. Nr. 241b';
  if (c.key === 'sax241a') return 'Sa 07 · Lfd. Nr. 241a';
  if (c.key === 'pw4u') return 'mit Faltenbalg';
  return patternLabel(c);
}

function patternLabel(c: WagonClass) {
  return (
    c.pattern
      ?.split(' · ')
      .at(-1)
      ?.replace(/ \(\d{4}\)$/, '') ?? c.name.replace(' der Reichspost', '')
  );
}

function gciLabel(c: WagonClass) {
  return (
    'Skizze 70 · ' +
    (c.key === 'elDietrich' ? 'de Dietrich · 40 Plätze III. Klasse' : c.name)
  );
}
function construction(c: WagonClass) {
  if (c.key === 'elDietrich' || c.key === 'elMan') return gciLabel(c);
  const a10 = saxA10Style(c.model);
  if (a10)
    return (
      'A10 · Sachsen ' +
      a10.number +
      (a10.cab ? ' · mit Bremserhaus' : ' · ungebremst')
    );
  const km = saxA7Style(c.model);
  const a6 = km ?? saxA6Style(c.model);
  if (a6)
    return (
      (km ? 'A7 · Km ' : 'A6 · Sachsen ') +
      a6.number +
      (a6.cab ? ' · mit offenem Bremserhaus' : ' · ungebremst')
    );
  if (c.group === 'Person') return coach(c);
  if (c.key === 'kessel') return 'Kesselwagen';
  const style = saxonStyle(c.key);
  if (style) return '15 t · ' + style.name;
  const open = bay310Style(c.key);
  if (open) return 'Blatt ' + open.name;
  const work = workVariant(c.key);
  if (work) return work.name;
  if (c.key === 'esslingen' || c.key === 'bierwagen') return 'Bierwagen';
  if (c.key === 'fischwagen') return 'Fischzucht Kluth';
  return c.pattern ?? c.name;
}

const paired = new Set(wagonClasses.map((c) => c.brakeAlternative));
export function brakeDescription(c: WagonClass, cab?: boolean) {
  if (privateWagon(c.model)?.stand === 'hand') return 'mit offener Handbremse';
  if (c.key === 'el425') return 'mit Bremserhaus';
  if (['el449', 'eloqrcab', 'mffe4920'].includes(c.key))
    return 'mit offener Bremserbühne';
  if (c.key === 'eloqr' || c.key === 'goe16614') return 'ungebremst';
  if (['mffeg', 'mffen', 'bay258', 'bay301'].includes(c.key))
    return 'ungebremst';
  if (c.key === 'elgm' || c.key === 'sax316gm98' || c.key === 'sax316gm00')
    return 'ungebremst';
  if (c.key === 'omk' && cab === false) return 'mit offener Bremserbühne';
  if (c.cab === 'optional' && cab === undefined) return '';
  if (
    !c.brakeAlternative &&
    c.cab !== 'optional' &&
    !paired.has(c.key) &&
    c.shape !== 'tank' &&
    !['bay356', 'bay351', 'iic13'].includes(c.key)
  )
    return '';
  if (/^sax(349|447|484)cab$/.test(c.key)) return 'mit offenem Bremsersitz';
  if (/^sax(316(?:gm)?|322|349|416|447|484)$/.test(c.key)) return 'ungebremst';
  if (workVariant(c.key)) return '';
  if (!(cab ?? c.cab === 'always')) return 'ohne Bremserhaus';
  return shortWagonKeys.includes(c.key)
    ? 'mit offenem Bremserhaus'
    : 'mit Bremserhaus';
}

export function wagonPresentation(c: WagonClass, cab?: boolean) {
  const title = heading(c);
  const variant = [construction(c), brakeDescription(c, cab)]
    .filter(Boolean)
    .join(' · ');
  const choice =
    c.group === 'Person' && wagonFamily(c.key)
      ? title + ' · ' + variant
      : variant;
  return { title, variant, choice };
}

function brakeAliases(c: WagonClass, cab?: boolean) {
  if (
    workVariant(c.key) ||
    c.key.startsWith('eloqr') ||
    c.key.startsWith('sax447') ||
    c.key.startsWith('sax349') ||
    c.key.startsWith('sax484')
  )
    return [];
  if (c.cab === 'optional' && cab === undefined)
    return ['mit Bremserhaus', 'ohne Bremserhaus'];
  return [(cab ?? c.cab === 'always') ? 'mit Bremserhaus' : 'ohne Bremserhaus'];
}

const a2Aliases = a2Regions.flatMap((id) => [
  railways[id] + ' ' + a2Number(id),
  railwayCodes[id] + ' ' + a2Number(id),
  a2Variant(id)!.mark + ' A2',
]);

export function wagonMatches(model: string, query: string, cab?: boolean) {
  const c = wagonClass(model);
  if (!c) return false;
  const { title, variant, choice } = wagonPresentation(c, cab);
  const region = c.suppliers.length === 1 ? railways[c.suppliers[0]] : '';
  const q = normalize(query);
  const family = wagonFamily(c.key);
  const aliases = [
    model,
    c.key,
    c.mark,
    c.name,
    c.pattern,
    family?.title,
    family && 'alias' in family ? (family.alias as string) : '',
    bay310Style(c.key) ? 'O / Oc · Bayern · Blatt 310' : '',
    title,
    variant,
    choice,
    c.mark + ' ' + c.name,
    title + ' ' + variant,
    [c.mark, region, c.pattern].join(' '),
    c.pattern && c.mark + ' ' + c.pattern,
    c.key === 'pfw' ? 'Gnfwl Pferdewagen' : '',
    workVariant(c.key) ? 'X Arbeitswagen' : '',
    ...(c.key === 'g' && !cab ? a2Aliases : []),
    ...brakeAliases(c, cab),
  ];
  return aliases.some((a) => a && normalize(a).includes(q));
}

export function modelPresentation(model: string, cab?: boolean) {
  const c = wagonClass(model);
  return c ? wagonPresentation(c, cab) : undefined;
}

export function memberLabel(model: string) {
  const c = wagonClass(model);
  if (!c) return;
  if (saxonStyle(c.key)) return '15 t';
  if (bay310Style(c.key)) return 'Blatt 310';
  return c.brakeAlternative ? construction(c) : wagonPresentation(c).choice;
}
