import { ShuntingIconLegend } from './ShuntingIconLegend';
import { Section } from './Figure';

function ShuntingIntro() {
  return (
    <ol>
      <li>
        Öffne an der Lok „Rangierauftrag“. Bei leerem Auftrag ist „Auf der Karte
        wählen“ aktiv. Zeige auf ein Ziel und prüfe vor dem Klick, welchen
        Schritt das Symbol ankündigt.
      </li>
      <li>
        Klicke auf Wagen zum Ankuppeln oder auf einen Gleispunkt zum Fahren.
        Wähle unter „Wagen abstellen“, welche Gruppe du abkuppeln willst. Beim
        Umsetzen muss der letzte Wagen die Weiche räumen, bevor du die Richtung
        wechselst.
      </li>
      <li>
        Ein Rechtsklick beendet die Kartenwahl. Prüfe die Reihenfolge, übernimm
        den Auftrag und starte ihn im Lokinspektor.
      </li>
    </ol>
  );
}

function ShuntingProposal() {
  return (
    <p>
      Bei leerem Plan kannst du die verfügbaren Vorschläge nutzen. „Zustellung
      planen“ sucht Wagen mit passendem Ladeauftrag, auch Leerwagen. „Zug
      bilden“ sammelt abholreife Wagen für dasselbe Ziel auf einem
      Übergabegleis. In Falkenried bleibt die Lok für die Anmeldung am Zug. In
      Westhafen kuppelt die Hafenlok die Dg-Wagen auf G6 ab. Fahre die Lok
      danach aus G6, damit der Dg die Wagen abholen kann. Prüfe den Vorschlag
      und wähle „Auftrag starten“. Bei Hindernissen wartet die Lok und plant für
      dieselben Wagen neu. Übernimmst du eine bearbeitete Kette, legst du die
      Schritte selbst fest. Im manuellen Stellwerk nennt der Lokführer am Halt
      das Signal und, wenn eindeutig, das Zielgleis. Stelle die Rangierstraße
      und gib das Signal frei.
    </p>
  );
}

export function ShuntingSection() {
  return (
    <Section id="rangierauftraege" title="Rangieraufträge">
      <ShuntingIntro />
      <ShuntingProposal />
      <p>
        <b>Zustellen.</b> Plane die Reihenfolge so, dass die Wagen beim Schieben
        in die Ladezone vor der Lok laufen. Die Lok setzt nicht selbstständig
        um. Wähle das Ladegleis im Rangierauftrag zum Be- oder Entladen.
        „Fahrziel setzen“ bewegt den ganzen Verband zum Zielpunkt. Mehr dazu
        unter „Wirtschaft → Transportaufträge und Ladearbeit“.
      </p>
      <p>
        <b>Unterbrechungen.</b> Bei einem belegten Weg, einem Signal auf Halt
        oder fehlendem Vorrat wartet die Lok. „Anhalten“ bremst den Verband,
        „Fortsetzen“ beginnt den unterbrochenen Schritt erneut.
      </p>
      <ShuntingIconLegend />
    </Section>
  );
}
