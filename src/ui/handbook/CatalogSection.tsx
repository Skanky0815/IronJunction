import { Section } from './Figure';

export function CatalogSection() {
  return (
    <Section title="Fahrzeugkatalog">
      <CatalogNavigation />
      <ul>
        <FreightWagons />
        <Locomotives />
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
      oder ohne Bremserhaus. Bild und Daten wechseln mit der Auswahl. In
      Mecklenburg bietet der C3 60 Plätze der III. Klasse, der D3i 32 der IV.
      Klasse. Für bis zu 6 t Reisegepäck und Expressgut wählst du den Pw3. Die
      beiden Oldenburger Salonwagen sind Sonderzügen vorbehalten und können
      nicht gekauft werden.
    </p>
  );
}

function CoveredWagons() {
  return (
    <>
      G A2, Gml und G II c 13 nehmen dieselben trockenen Waren auf. Mecklenburg
      und Oldenburg liefern den A2 ohne Bremserhaus. Der mecklenburgische G
      fährt höchstens 60 km/h, der oldenburgische Gm 65 km/h. Der Gml fasst mehr
      Leergut. Der II c 13 nimmt zusätzlich Expressgut auf.{' '}
    </>
  );
}

function FreightWagons() {
  return (
    <li>
      <b>Güterwagen.</b> Prüfe Waren, Ladegewicht und Handbremse.{' '}
      <CoveredWagons />
      <BavarianVans />
      Für Maschinen, Fahrzeuge und kurze Stahlprofile bis 14 t eignen sich auch
      die Rungenwagen II d 5 und A4. Die sächsischen Sml und Rm haben eine
      Handbremse und laden wie die bayerischen Rungen- und Plattformwagen bis zu
      14 t Rundholz oder Schnittholz. Die vierachsigen SSml laden bis zu 30 t
      Schnittholz oder 35 t Schienen. Bei Blatt 351 und 356 wirkt die Handbremse
      nur mit Bremser. Der Zweiachser nach Blatt 349 und der Dreiachser nach
      Blatt 358 I sind ungebremst. Der kurze Ot und die beiden bayerischen Wagen
      nach Blatt 310 fassen jeweils 12,5 t Kohle oder Schotter. Alle drei sind
      ungebremst. Die Wagen nach Blatt 310 nehmen auch 12 t Rundholz auf. Blatt
      309 fasst 12,5 t Kohle oder Schotter. Blatt 313 I und die badischen Wagen
      der Kaiserstuhlbahn laden bis zu 10 t Kohle. Bei allen drei Bauarten
      kannst du eine Ausführung mit Bremserhaus wählen. Die Handbremse braucht
      einen Bremser. <SaxonFreight /> Ein Teil der Wagen nach Blatt 309 trägt
      eine Plane. Sie wird beim Entladen automatisch gerafft und nach dem
      Beladen wieder zugezogen. Das bayerische Drehschemelpaar Hrz nach Blatt
      339 trägt zusammen 20 t Rundholz. Es ist mit und ohne Bremserhaus
      erhältlich. <RegionalFreight /> Den Fischwagen kannst du bei Sachsen
      kaufen. Er nimmt ausschließlich Fisch auf, bis zu 15 t.
    </li>
  );
}

function SaxonFreight() {
  return (
    <>
      In Sachsen laden Nr. 447 und 484 je 10 t Kohle, Nr. 484 auch Koks. Nr. 349
      fasst 10 t Stückgut, Kartoffeln oder Getreidesäcke. Alle drei gibt es
      ungebremst oder mit offenem Bremsersitz. Für dieselben Waren kannst du den
      G2 Nr. 322 mit 10 t oder den G3 Nr. 316 und den Gm mit jeweils 15 t
      wählen. Der O3 Nr. 416 lädt 15 t Kohle. Diese vier gibt es ungebremst oder
      mit Bremserhaus. Die Gm 14483 und 18133 sind ungebremst. Den sächsischen
      A1 für bis zu 15 t Schüttgut oder 12 t Rundholz gibt es mit Bremserhaus
      (47771) oder offener Bremserbühne (47772). Der sächsische A6 lädt 15 t
      Kohle oder Schotter. Die Ausführung 46954 hat eine Handbremse, 46770 ist
      ungebremst. Für bis zu 20 t Schüttgut wählst du den A10 mit Bremserhaus
      (47673) oder ohne Bremse (48083). Für 15 t gebrannten Kalk gibt es den Km
      der Bauart A7 mit Handbremse (26971) oder ungebremst (36978). Die
      Handbremse zählt nur mit Bremser. Die sächsischen Kesselwagen fassen je 15
      t Petroleum oder Teer. Eine Handbremse haben die Wagen der Löbtauer
      Spritfabrik, der Rositzer Zuckerraffinerie, von Jacques Paucker und der
      Bauart Görlitz 1918. Die Rostocker Wagen von Dieckmann &amp; Betcke fassen
      15 t Petroleum. Nur die Ausführung mit Bremserhaus hat eine Handbremse.
      Bayerische Bassinwagen mit Spiritus und leere Topfwagen laufen als
      Privatwagen im Durchgangsgüterzug. Du kannst sie weder kaufen noch für
      eigene Ladeaufträge einsetzen.
    </>
  );
}

function BavarianVans() {
  return (
    <>
      Beim bayerischen Fakultativwagen wählst du beim Kauf zwischen 40 Plätzen
      der III. Klasse und 15 t Stückgut. Diese Einrichtung bleibt fest. Der
      dreiachsige Nwl nimmt bis zu 5 t Stückgut auf. Der Gl (Blatt 258) lädt 10
      t Stückgut, Kartoffeln oder Getreidesäcke, der offene VO (Blatt 301) bis
      zu 15 t Vieh. Beide gibt es ungebremst oder mit Handbremse, die nur mit
      Bremser wirkt. In Mecklenburg fasst der Gm 15 t Stückgut, Kartoffeln oder
      Getreidesäcke, der Wärmeschutzwagen N 12 t Rohmilch oder 15 t Seefisch.
      Auch hier bremst nur die Ausführung mit besetztem Bremserhaus. Für
      Rohmilch in Kannen nehmen der bayerische Gk und der Nm nach Blatt 276
      jeweils bis zu 12 t auf. Beide haben eine Druckluftbremse. Beim Nm kann
      zusätzlich ein Bremser die Handbremse bedienen.{' '}
    </>
  );
}

function Locomotives() {
  return (
    <li>
      <b>Lok.</b> Prüfe Zuglast, Preis, Unterhalt und Zugarten. Die S 1 fährt
      nur leer. Die S 2 zieht mit 15 m³ Wasser leichte Schnell-, Eil- und
      Personenzüge bis 100 km/h. S 3, S 4, S 5, S 5.1, S 5.2, S 6, S 7, S 10, S
      10.1, S 10.2 und VIII V1 ziehen Schnell- und Eilzüge. Die E.L. S 5
      erreicht 100 km/h und führt 18 m³ Wasser mit. S 10.1 und S 10.2 erreichen
      120 km/h und fassen je 31,5 m³ Wasser. Die P 10 zieht schwere Schnell-,
      Eil- und Personenzüge bis 110 km/h und führt 31,5 m³ Wasser mit. Die VIII
      V1 erreicht 85 km/h. Die P 1 zieht leichte Personenzüge bis 70 km/h. P 2
      und XII H2 ziehen Personenzüge bis 80 km/h, die XII H2 auch Eilzüge. P
      3.1, P 3.2, P 4.1, P 4.2 und die mecklenburgische VII ziehen auch leichte
      Eilzüge bis 90 km/h. P 1, P 2 und P 3.2 führen je 10,5 m³ Wasser mit, P
      3.1 und oldenburgische P 4.1 je 12 m³, preußische P 4.1 und VIII V1 je 15
      m³. XII H2, preußische P 4.2, P 6, P 7 und VII fassen je 16 m³, die
      oldenburgischen P 4.2, S 3 und S 5.2 je 20 m³. S 3 und S 4 aus
      Elsaß-Lothringen fahren mit 15 m³ Wasser bis zu 100 km/h. Die Oldenburger
      S 3 erreicht 95 km/h, die S 5.2 mit beiden Tenderbauarten 100 km/h.
    </li>
  );
}

function RegionalFreight() {
  return (
    <>
      Den Arbeitswagen X für 10 t Schotter gibt es ohne Bremsstand, mit
      Bremserhaus oder mit Handbremsbühne. Der kurze X aus Mecklenburg fasst 6 t
      und fährt bis 40 km/h. Der Oldenburger Venmz fasst 15 t Kleinvieh und ist
      ungebremst. Die sächsischen Vemgz fassen ebenfalls 15 t und haben eine
      Handbremse. Beim V kannst du das Bremserhaus wählen.
    </>
  );
}
