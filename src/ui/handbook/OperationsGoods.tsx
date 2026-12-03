import { Section } from './Figure';

export function GoodsSection() {
  return (
    <Section title="Waren, Betriebe und Aufträge">
      <ul>
        <li>
          Das <b>Sägewerk</b> macht aus Rundholz Schnittholz (06–18 Uhr), das{' '}
          <b>Schotterwerk</b> bricht Schotter (06–22 Uhr). <b>Lindenau</b>{' '}
          liefert Rundholz, Stückgut und Kohle, <b>Westhafen</b> nimmt
          Schnittholz und Schotter ab.
        </li>
        <li>
          Aus Lagerbeständen entstehen Transportaufträge; freie leere Wagen
          bekommen automatisch einen Wagenauftrag. <b>Aufträge</b> zeigt
          Transporte und Wagen, <b>Betriebe</b> Lager, Arbeitszeiten und
          Bedarfe.
        </li>
        <li>
          Wagen vollständig in der Ladezone abstellen und{' '}
          <b>Ladearbeiten starten</b>; verladen wird nur in den Verladezeiten.
          Während der Arbeiten sind Bewegung und Kuppeln gesperrt.
        </li>
      </ul>
    </Section>
  );
}

export function CatalogSection() {
  return (
    <Section title="Fahrzeugkatalog">
      <p>
        Das Bücherreihen-Symbol oben rechts öffnet den Katalog aller preußischen
        Lok- und Wagenbauarten von 1880 bis 1920 mit Ansicht, technischen Daten,
        Kaufpreis und Unterhalt. Einsetzen lassen sich T 3, T 9.3, T 11, G 7.1,
        G 8.1, G 10 und P 8; Werte ohne Beleg sind als „Annahme“ markiert.
      </p>
    </Section>
  );
}
