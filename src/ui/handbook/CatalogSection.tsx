import { Section } from './Figure';

export function CatalogSection() {
  return (
    <Section title="Fahrzeugkatalog">
      <p>
        Öffne den Fahrzeugkatalog im Haupt- oder Pausemenü. Suche nach Gattung
        oder Bauart. Mit einem Wappen filterst du nach Bahnverwaltung, mit
        „Alle“ hebst du den Filter auf. Wähle die passende Ausführung, etwa mit
        oder ohne Bremserhaus. Bild und Daten wechseln mit der Auswahl.
      </p>
      <ul>
        <li>
          <b>Güterwagen.</b> Vergleiche die zugelassenen Waren und das
          Ladegewicht mit dem Auftrag. Brauchst du eine Handbremse, prüfe die
          gewählte Variante. Alle fünf Länderbahnen bieten den Arbeitswagen X
          ohne Bremsstand, mit Bremserhaus oder mit offener Handbremsbühne an.
          Den Verschlagwagen V gibt es mit und ohne Bremserhaus. X und V werden
          leer geliefert und erhalten keine Ladeaufträge.
        </li>
        <li>
          <b>Lok.</b> Vergleiche die Zuglast mit dem Gewicht der beladenen
          Wagen. Prüfe vor dem Kauf auch Preis und Unterhalt.
        </li>
        <li>
          <b>Zuglänge.</b> Rechne Lok und gegebenenfalls Tender mit ein, wenn du
          prüfst, ob der Verband zwischen die Grenzzeichen passt.
        </li>
      </ul>
    </Section>
  );
}
