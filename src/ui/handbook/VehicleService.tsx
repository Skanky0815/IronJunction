import { Section } from './Figure';

export function ServiceSection() {
  return (
    <Section title="Lokdienst">
      <p>
        „Bekohlen“ gibt es für die einzelne Lok passend am Bekohlungskran,
        „Wasser fassen · 45 s“ am Wasserkran und „Reparieren · 120 s“ im
        Lokschuppen. Zum genauen Aufstellen eine Lok auswählen und den passenden
        Kran anklicken. Der Kohlekran füllt in Hunt-Zyklen aus dem endlichen
        Bansenvorrat; fehlt Kohle, offene Kohlewagen auf dem Nachfüllgleis
        entladen. Lokdienste erfordern Stillstand ohne Fahrstraße.
      </p>
    </Section>
  );
}

export function CargoSection() {
  return (
    <Section title="Wagen beladen und abholen">
      <p>
        Jeder Wagen hat einen Auftrag (Reiter „Aufträge“). Wagen vollständig in
        die passende Ladezone am Sägewerk, Schotterwerk oder Kohlenbansen
        stellen, anhalten, Fahrstraße auflösen und „Ladearbeiten starten“.
        Während der Ladearbeit sind Bewegen, Kuppeln und Trennen gesperrt.
      </p>
      <p>
        Fertige Wagen ohne Lok auf einem Übergabegleis abstellen (90 m Abstand
        zu beiden Gleisenden) und unter „Fahrplan“ mit „Abholung melden“ an die
        G 8.1 übergeben.
      </p>
    </Section>
  );
}

export function KeyboardSection() {
  return (
    <Section title="Tastatur">
      <p>
        Mit ausgewählter Lok: Z Fahrziel setzen, H Anhalten, R Richtung
        wechseln, K Ankuppeln, T Rangier- / Zugfahrt. N wählt die nächste Lok.
        Alle Tasten und ihre Änderung stehen unter „Optionen“ im Abschnitt
        „Tastatur“.
      </p>
    </Section>
  );
}
