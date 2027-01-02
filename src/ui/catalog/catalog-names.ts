import { isPrussianCc } from '../../shared/coach-templates';
import { railways } from '../../shared/railways';
import { wagonClass, type WagonClass } from '../../simulation/wagon-classes';
import type { CatalogEntry, CatalogView } from './catalog-entries';
import { memberLabel, wagonPresentation } from './wagon-presentation';

const distinctions: Record<string, string> = {
  sax3322: 'zwei Zwischenabteile',
  saxOne: 'ein Zwischenabteil',
  sax1047: 'mit Schlafabteilung',
  sax24: 'Gesellschaftswagen',
  sax959: 'Mitteleinstieg',
  sax961: 'Mitteleinstieg',
  pw4u: 'mit Faltenbalg',
  pw4: 'ohne Faltenbalg',
  saxSummer: 'Sommerwagen III. Klasse',
  saxFourth: 'Umbau IV. Klasse',
  sax241a: 'Sa 07',
  sax241b: 'Sa 18',
  wueB: 'zitronengelb',
  wueC72: 'IV. Klasse',
};

function splitMark(c: WagonClass) {
  const [head, ...rest] = wagonPresentation(c).title.split(' · ');
  const type = head === c.mark.split(' Bay ')[0] ? c.mark : head;
  const [first, ...tail] = type.split(' · ');
  const match = first.match(/^(.+?) ((?:(?:Sa|Bay|wü|bad|pr) )?\d+[a-z]?)$/);
  const suffix = match?.[2] ?? '';
  return {
    title: match?.[1] ?? first,
    details: [
      /^\d/.test(suffix) ? first : suffix,
      ...(tail.length ? tail : rest),
    ],
  };
}

function patternDetails(c: WagonClass, title: string) {
  if (!c.pattern || c.assumed.includes('Baumuster')) return [];
  return c.pattern.split(' · ').map((part) =>
    (part + ' ')
      .replace(title + ' ', '')
      .replace(/\(\d{4}\)/, '')
      .replace(/^pr(?=\d)/, 'Pr ')
      .trim(),
  );
}

function coachView(c: WagonClass): CatalogView {
  const { title, details } = splitMark(c);
  if (c.key === 'bb18')
    return { title, variant: 'B4 Pr 18', label: 'B4 Pr 18' };
  if (c.key === 'cc' || isPrussianCc(c.key)) {
    const variant = 'C4 Pr ' + (c.key === 'cc' ? '02' : c.key.slice(2));
    return { title, variant, label: variant };
  }
  if (c.key === 'bcc05' || c.key === 'bcc07') {
    const variant = 'BC4 Pr ' + c.key.slice(-2);
    return { title, variant, label: variant };
  }
  const parts = [
    ...details,
    ...patternDetails(c, title),
    distinctions[c.key] ?? '',
  ].filter(Boolean);
  const variant =
    [...new Set(parts)].join(' · ') || c.name.replace(' der Reichspost', '');
  return { title, variant, label: variant };
}

const esslingenView: CatalogView = {
  title: 'Bierwagen',
  variant: 'Esslingen · 600048 P',
  label: 'Esslingen · 600048 P',
};

export function wagonView(model: string, cab?: boolean): CatalogView {
  const c = wagonClass(model)!;
  if (c.group === 'Person' && c.key !== 'elDietrich') return coachView(c);
  if (c.key === 'esslingen') return esslingenView;
  const { title, variant } = wagonPresentation(c, cab);
  const label = cab === undefined ? (memberLabel(model) ?? variant) : variant;
  return { title, variant, label };
}

export function locomotiveView(
  entry: CatalogEntry,
  family: CatalogEntry[],
): CatalogView {
  const region = railways[entry.suppliers[0]];
  const siblings = family.filter((e) => e.suppliers[0] === entry.suppliers[0]);
  return {
    title: entry.title,
    variant: entry.portrait.model,
    label: siblings.length > 1 ? region + ' · ' + entry.title : region,
  };
}
