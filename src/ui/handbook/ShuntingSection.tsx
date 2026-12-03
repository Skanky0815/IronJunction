import { Section } from './Figure';

export function ShuntingSection() {
  return (
    <Section title="Rangieraufträge">
      <p>
        Eigene Loks arbeiten unter <b>Rangierauftrag</b> eine Kette ab: Wagen
        ankuppeln, zu einem Gleis oder einer Ladezone fahren und Wagen
        abstellen. Schritte lassen sich sortieren und entfernen. Am Signal oder
        bei belegtem Weg wartet die Kette und fährt nach der Freigabe weiter.
        Anhalten bremst regulär, Fortsetzen beginnt den Schritt neu. Ob die Lok
        schiebt oder zieht, bestimmst du über die Reihenfolge; umgesetzt wird
        nicht automatisch.
      </p>
    </Section>
  );
}
