import { G10L } from '../shared/g10l-geometry';
import { modelRegions, regions, liveries } from '../rendering/g12-liveries';
export function describeG12(page: string | null) {
  const region = modelRegions.find((r) => page === 'g12-' + r);
  const title = document.querySelector('.toolbar > span')!;
  document.querySelector('footer')!.textContent =
    'A01/B01 · Karte   A02/B02 · Seiten   E01 · Lok   T01 · Tender   F01/R01 · Front und Heck   P01 · Fahrwerk   S01 · Stellwerk';
  if (page === 'g121-vergleich') {
    title.textContent = 'G 12.1 · 5551 und XIII H · 1165 (1917)';
    document.querySelector('footer')!.textContent =
      'A/B · beide Seiten   S · Seitenansicht   ·   pr 2′2′ T 21,5 und sä 2′2′ T 21';
    return;
  }
  if (page === 'g12-vergleich') {
    title.textContent =
      'G 12 · Preußen 5593 · ' +
      regions.map((r) => liveries[r].label).join(' · ');
    document.querySelector('footer')!.textContent =
      'A · Lokführerseite   B · Gegenseite   S · Seitenansicht   ·   3 T 20 · Sachsen mit sä 3 T 21 (Maße angenähert)';
    return;
  }
  title.textContent =
    page === 'g121-elsass'
      ? 'E.L. G 12.1 · 5551 · 1′E h3 + 2′2′ T 21,5'
      : region === 'sachsen'
        ? 'XIII H · Sachsen 1185 · sä 3 T 21 · 18,795 m (Annahme)'
        : 'G 12 · ' +
          (region ? liveries[region].label : 'Magdeburg 5593') +
          ' · ' +
          (region === 'baden' ? '18,475' : '18,495') +
          ' m · 1′E h3 + 3 T 20';
}

export function describeG10(elsass: boolean) {
  document.querySelector('.toolbar > span')!.textContent = elsass
    ? 'E.L. G 10 · 5401 · E h2 + 3 T 16,5'
    : `G 10 · Baukasten · ${G10L.length.toLocaleString('de-DE')} m · E h2 + 3 T 16,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: Fahrwerk · S01: Stellwerk. Alle fünf Achsen sind gekuppelt.';
}
