import { Section } from './Figure';

export function ShuntingSection() {
  return (
    <Section title="Rangieraufträge">
      <p>
        Eigene Loks arbeiten unter <b>Rangierauftrag</b> eine Kette ab: Wagen
        ankuppeln, zu einem Gleis oder einer Ladezone fahren, be- oder entladen
        und Wagen abstellen. Die Schritte „Beladen“ und „Entladen“ bieten nur
        Anlagen mit Lokbedarf und passende Aufträge der vorgesehenen Wagen an.
        Am Schotterwerk werden die Wagen einzeln unter den Auslauf gestellt;
        erst nach dem Laden und Schließen geht es mit dem nächsten Schritt
        weiter. Fehlender Vorrat oder geschlossene Ladezeiten lassen den Auftrag
        warten. Mit „Auf der Karte wählen“ genügt ein Klick: Wagen werden
        angekuppelt oder abgestellt, ein Gleispunkt wird zum Fahrziel. Schritte
        lassen sich sortieren und entfernen. Am Signal oder bei belegtem Weg
        wartet die Kette und fährt nach der Freigabe weiter. Anhalten bremst
        regulär, Fortsetzen beginnt den Schritt neu. Ob die Lok schiebt oder
        zieht, bestimmst du über die Reihenfolge; umgesetzt wird nicht
        automatisch.
      </p>
    </Section>
  );
}
