import type { LabAsset } from './asset-lab-state';
export function bayPlatformDefaults(
  variant: 'bay351' | 'bay349' | 'bay356' | 'bay358',
): LabAsset[] {
  const prefix = 'flat:' + variant + ':';
  return [
    { id: 'P1', kind: prefix + 'model', x: -4, y: -8, angle: 0.16 },
    { id: 'P2', kind: prefix + 'side', x: -4, y: -2, angle: 0 },
    { id: 'P3', kind: prefix + 'logs', x: -4, y: 3, angle: Math.PI - 0.16 },
    { id: 'P4', kind: prefix + 'boards', x: -4, y: 8, angle: 0.16 },
    { id: 'REF', kind: 'interlocking', x: 7, y: 0, angle: 0 },
  ];
}

export function sheetModes(sheet: string, i: number) {
  if (sheet === 'elgm' || /^sax(early|gm|316|322|349)$/.test(sheet))
    return ['model', 'side', 'opposite'];
  return sheet === 'bay309'
    ? [i ? 'gathered' : 'model', 'side', i ? 'covered' : 'gravel']
    : ['model', 'side', sheet === 'sax484' ? 'coke' : 'coal'];
}
export function describeOstbahn(sheet: string | null) {
  if (sheet === 'mffe') {
    document.querySelector('.toolbar > span')!.textContent =
      'Mecklenburg · G und Wärmeschutzwagen';
    document.querySelector('footer')!.textContent =
      'Oben G · unten Wärmeschutzwagen · links ohne, rechts mit Bremserhaus · je Seitenansicht und Gegenseite';
    return;
  }
  if (sheet === 'bayglvo') {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · Gl und VO';
    document.querySelector('footer')!.textContent =
      'Oben Gl · unten VO · links ohne, rechts mit Bremserhaus · je Seitenansicht und Gegenseite';
    return;
  }
  describeRegionalSheet(sheet);
}
function describeRegionalSheet(sheet: string | null) {
  if (sheet === 'elgm') return describeElGm();
  if (sheet === 'saxearly') {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · Gm 14483 und 18133';
    document.querySelector('footer')!.textContent =
      'Links 1898 · rechts 1900 · Vergleich mit Stellwerk';
    return;
  }
  if (sheet === 'sax322') {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · G2 Nr. 322';
    document.querySelector('footer')!.textContent =
      'Links ungebremst, rechts mit Bremserhaus · 4 m Achsstand · 10 t · REF Stellwerk';
    return;
  }
  if (sheet === 'saxgm' || sheet === 'sax316' || sheet === 'sax416') {
    document.querySelector('.toolbar > span')!.textContent =
      sheet === 'saxgm'
        ? 'Sachsen · Gm 18417 und 70208'
        : sheet === 'sax416'
          ? 'Sachsen · O3 Nr. 416'
          : 'Sachsen · G3 Nr. 316';
    document.querySelector('footer')!.textContent =
      'Links ungebremst, rechts mit Bremserhaus · 4,50 m Achsstand · 15 t · REF Stellwerk';
    return;
  }
  describeOtherSheet(sheet);
}
function describeOtherSheet(sheet: string | null) {
  if (sheet === 'eloqr') {
    document.querySelector('.toolbar > span')!.textContent =
      'E.L. · Oqr 2406 und 2405';
    document.querySelector('footer')!.textContent =
      'Goossens · 1871/72 · links ohne Bremse, rechts mit Bremsstand · 10 t · REF Stellwerk';
    return;
  }
  if (sheet?.startsWith('sax')) {
    document.querySelector('.toolbar > span')!.textContent =
      sheet === 'sax349'
        ? 'Sachsen · Gedeckter Wagen Nr. 349'
        : sheet === 'sax484'
          ? 'Sachsen · Kokswagen Nr. 484'
          : 'Sachsen · O2 · Lfd. Nr. 447';
    document.querySelector('footer')!.textContent =
      'Links ungebremst, rechts mit offenem Bremsersitz · 3 m Achsstand · 10 t · REF Stellwerk';
    return;
  }
  if (sheet === 'bad-365') {
    document.querySelector('.toolbar > span')!.textContent =
      'Baden · Kaiserstuhlbahn 1894';
    document.querySelector('footer')!.textContent =
      '40700 ohne Bremserhaus · 8,50 m / 40501 mit Bremserhaus · 8,80 m · 4,70 m Achsstand · REF Stellwerk';
    return;
  }
  describeBavarian(sheet);
}
function describeBavarian(sheet: string | null) {
  const gable = sheet === 'bay309';
  document.querySelector('.toolbar > span')!.textContent = gable
    ? 'Bayern · Ostbahnwagen mit Giebelbalken · Blatt 309'
    : 'Bayern · Ostbahn-Kohlewagen · Blatt 313 I';
  document.querySelector('footer')!.textContent =
    'Links ohne, rechts mit Bremserhaus · ' +
    (gable
      ? '7,924 m über Puffer · 3,59 m Achsstand · 12,5 t Kohle oder Schotter'
      : '8,224 m über Puffer · 3,59 m Achsstand · 10 t Kohle') +
    ' · REF Stellwerk';
}

function describeElGm() {
  document.querySelector('.toolbar > span')!.textContent =
    'E.L. · Gm II b 3 · Blatt 83';
  document.querySelector('footer')!.textContent =
    'De Dietrich · 33106 links · 33184 mit Bremserhaus rechts · 4,50 m Achsstand · 15 t';
}

export function ostbahnModes(v: string) {
  return {
    ...(v.startsWith('mffen')
      ? { milk: 'Rohmilch', fish: 'Seefisch' }
      : v.startsWith('bay301')
        ? { cattle: 'Vieh' }
        : /^(mffeg|bay258|elgm|sax(316|322|349))/.test(v)
          ? {
              crates: 'Stückgut',
              potatoes: 'Kartoffeln',
              grain: 'Getreidesäcke',
            }
          : v.startsWith('sax484')
            ? { coke: 'Koks', coal: 'Kohle' }
            : { coal: 'Kohle' }),
    ...(v.startsWith('bay309')
      ? {
          gravel: 'Schotter',
          covered: 'Kohle mit Plane',
          gathered: 'Leer · Plane gerafft',
        }
      : {}),
  };
}
