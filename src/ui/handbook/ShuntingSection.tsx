import { ShuntingIconLegend } from './ShuntingIconLegend';
import { Section } from './Figure';

function ShuntingIntro() {
  return (
    <p>
      Eigene Loks arbeiten unter <b>Rangierauftrag</b> eine Kette ab. Beim
      Öffnen ohne Auftrag ist „Auf der Karte wählen“ schon aktiv; ein
      Rechtsklick beendet die Kartenwahl, die Schritte bleiben. Jeder Klick
      setzt einen Schritt: Wagen werden angekuppelt oder abgestellt, ein
      Gleispunkt wird zum Fahrziel, das Ausziehgleis zieht hinter das
      Rangiersignal, Wasserkran, Bekohlung und Sandturm versorgen die Lok. Auf
      Bw-Gleis 4 setzt du mit der Grube den Schritt „Entschlacken“ und mit
      Gestell, Lore oder Gleisende den Schritt „Rauchkammer warten“. Auch im
      Schuppen ist Wartung möglich. Ladegleise setzen „Beladen“ oder „Entladen“,
      wenn Anlage und Aufträge der vorgesehenen Wagen dazu passen. Ein Hinweis
      am Mauszeiger zeigt vorher den Schritt; ohne Hinweis passiert nichts.
      Abzustellende Wagengruppen, auch erst geplante, wählst du zusätzlich unter
      „Wagen abstellen“. Bei der Umfahrt in Kleinwalde wählst du zuerst Gleis 2
      und dann das Ausziehgleis vor Ra 10. Der zweite Schritt heißt „Fahren bis
      vor Ra 10“. Übernimm den Auftrag und starte ihn im Lokinspektor.
    </p>
  );
}

function ShuntingProposal() {
  return (
    <p>
      Bei leerem Plan sucht „Zustellung planen“ eigene Wagen mit passendem
      Ladeauftrag, auch Leerwagen. „Zug bilden“ sammelt abholreife Wagen für
      dasselbe Ziel auf einem Übergabegleis. Die Lok bleibt für die Anmeldung am
      Zug. Prüfe den Vorschlag und wähle „Auftrag starten“. Bei Hindernissen
      wartet die Lok und plant für dieselben Wagen neu. Übernimmst du eine
      bearbeitete Kette, legst du die Schritte selbst fest. Im manuellen
      Stellwerk nennt der Lokführer am Halt das Signal und, wenn eindeutig, das
      Zielgleis. Stelle die Rangierstraße und gib das Signal frei.
    </p>
  );
}

export function ShuntingSection() {
  return (
    <Section id="rangierauftraege" title="Rangieraufträge">
      <ShuntingIntro />
      <ShuntingProposal />
      <p>
        An Sägewerk, Güterschuppen und Kohlenbansen schiebt die Lok die Wagen in
        die Ladezone und kuppelt sie dort ab. Dafür müssen die Wagen vor der Lok
        laufen. Am Schotterwerk werden die Wagen einzeln unter den Auslauf
        gestellt; erst nach dem Laden und Schließen geht es weiter. Fehlender
        Vorrat, geschlossene Ladezeiten, ein Halt zeigendes Signal oder ein
        belegter Weg lassen die Kette warten. Schritte lassen sich sortieren und
        entfernen. Anhalten bremst regulär, Fortsetzen beginnt den Schritt neu.
        Ob die Lok schiebt oder zieht, bestimmst du über die Reihenfolge;
        umgesetzt wird nicht automatisch. Mit „Fahrziel setzen“ fährt der ganze
        Verband zum angeklickten Punkt auf dem Ladegleis. Zum Be- oder Entladen
        wählst du das Gleis im Rangierauftrag.
      </p>
      <ShuntingIconLegend />
    </Section>
  );
}
