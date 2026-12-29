import { Section } from './Figure';

export function CatalogSection() {
  return (
    <Section title="Fahrzeugkatalog">
      <CatalogNavigation />
      <ul>
        <FreightWagons />
        <li>
          <b>Lok.</b> Prüfe Zuglast, Preis, Unterhalt und Zugarten. Die S 1
          fährt nur leer. S 3, S 4, S 5.1, S 5.2, S 6, S 10, S 10.1 und VIII V1
          ziehen Schnell- und Eilzüge. Die VIII V1 erreicht 85 km/h. P 2 und XII
          H2 ziehen Personenzüge bis 80 km/h, die XII H2 auch Eilzüge. P 3.1, P
          3.2, P 4.1, P 4.2 und die mecklenburgische VII ziehen auch leichte
          Eilzüge bis 90 km/h. P 2 und P 3.2 führen je 10,5 m³ Wasser mit, P 3.1
          12 m³ und P 4.1 sowie VIII V1 je 15 m³. XII H2, preußische P 4.2 und
          VII fassen je 16 m³, die oldenburgische P 4.2 20 m³.
        </li>
        <li>
          <b>Zuglänge.</b> Rechne Lok und gegebenenfalls Tender mit ein, wenn du
          prüfst, ob der Verband zwischen die Grenzzeichen passt.
        </li>
      </ul>
    </Section>
  );
}

function CatalogNavigation() {
  return (
    <p>
      Öffne den Fahrzeugkatalog im Haupt- oder Pausemenü. Die Reiter trennen
      Loks nach S, P, G und T sowie Reisezug-, Güter-, Gepäck-, Post- und
      Bahndienstwagen. Pwg und Pg findest du bei den Gepäckwagen, den
      Arbeitswagen X bei den Bahndienstwagen. Die Suche nach Gattung oder Bauart
      durchsucht alle Reiter. Mit einem Wappen filterst du nach Bahnverwaltung,
      mit „Alle“ hebst du den Filter auf. Bei einer Gattung mit mehreren
      Bauarten wählst du zuerst die Bauart und dann die Ausführung, etwa mit
      oder ohne Bremserhaus. Bild und Daten wechseln mit der Auswahl.
    </p>
  );
}

function FreightWagons() {
  return (
    <li>
      <b>Güterwagen.</b> Prüfe Waren, Ladegewicht und Handbremse. G A2, Gml und
      G II c 13 nehmen dieselben trockenen Waren auf. Der Gml fasst mehr
      Leergut. Der II c 13 nimmt zusätzlich Expressgut auf. Für Maschinen,
      Fahrzeuge und kurze Stahlprofile bis 14 t eignen sich auch die Rungenwagen
      II d 5 und A4. Den sächsischen Rungenwagen mit Handbremse gibt es in Grau
      und Rotbraun. Beide laden wie die bayerischen Rungen- und Plattformwagen
      bis zu 14 t Rundholz oder Schnittholz. Bei Blatt 351 und 356 wirkt die
      Handbremse nur mit Bremser. Der Zweiachser nach Blatt 349 und der
      Dreiachser nach Blatt 358 I sind ungebremst. Der kurze Ot und die beiden
      bayerischen Wagen nach Blatt 310 fassen jeweils 12,5 t Kohle oder
      Schotter. Alle drei sind ungebremst. Die Wagen nach Blatt 310 nehmen auch
      12 t Rundholz auf. Blatt 309 fasst 12,5 t Kohle oder Schotter, Blatt 313 I
      ausschließlich Kohle bis 10 t. Bei beiden kannst du eine Ausführung mit
      Bremserhaus wählen. Die Handbremse braucht einen Bremser. Ein Teil der
      Wagen nach Blatt 309 trägt eine Plane. Sie wird beim Entladen automatisch
      gerafft und nach dem Beladen wieder zugezogen. Das bayerische
      Drehschemelpaar Hrz nach Blatt 339 trägt zusammen 20 t Rundholz. Es ist
      mit und ohne Bremserhaus erhältlich. Alle fünf Länderbahnen bieten den
      Arbeitswagen X für 10 t Schotter ohne Bremsstand, mit Bremserhaus oder mit
      Handbremsbühne an. Den V für Kleinvieh gibt es mit und ohne Bremserhaus.
      Den Fischwagen kannst du bei Sachsen kaufen. Er nimmt ausschließlich Fisch
      auf, bis zu 15 t.
    </li>
  );
}
