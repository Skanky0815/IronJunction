export function describeOstbahn(sheet: string | null) {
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
