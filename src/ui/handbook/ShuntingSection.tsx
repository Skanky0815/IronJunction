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
      Rangiersignal, Wasserkran, Bekohlung und hinterer Lokschuppen versorgen
      und reparieren. Ladegleise setzen „Beladen“ oder „Entladen“, wenn Anlage
      und Aufträge der vorgesehenen Wagen dazu passen. Ein Hinweis am Mauszeiger
      zeigt vorher den Schritt; ohne Hinweis passiert nichts. Abzustellende
      Wagengruppen, auch erst geplante, wählst du zusätzlich unter „Wagen
      abstellen“.
    </p>
  );
}

export function ShuntingSection() {
  return (
    <Section id="rangierauftraege" title="Rangieraufträge">
      <ShuntingIntro />
      <p>
        An Sägewerk, Güterschuppen und Kohlenbansen schiebt die Lok die Wagen
        bis ans Ende der Ladezone, startet die Ladearbeiten und wartet, bis sie
        fertig sind; die Wagen müssen dafür vor der Lok laufen. Am Schotterwerk
        werden die Wagen einzeln unter den Auslauf gestellt; erst nach dem Laden
        und Schließen geht es weiter. Fehlender Vorrat, geschlossene Ladezeiten,
        ein Halt zeigendes Signal oder ein belegter Weg lassen die Kette warten.
        Schritte lassen sich sortieren und entfernen. Anhalten bremst regulär,
        Fortsetzen beginnt den Schritt neu. Ob die Lok schiebt oder zieht,
        bestimmst du über die Reihenfolge; umgesetzt wird nicht automatisch.
        „Fahrziel setzen“ führt dieselben Aktionen sofort aus.
      </p>
      <ShuntingIconLegend />
    </Section>
  );
}
