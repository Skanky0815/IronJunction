import { Section } from './Figure';

export function ServiceSection() {
  return (
    <Section title="Lokdienst">
      <p>
        Unter „Lokdienst · Reparatur und Versorgung“: „Bekohlen · 30 s“ und
        „Reparieren · 120 s“ nur für die einzelne Lok im Lokschuppen, „Wasser
        fassen · 45 s“ im Schuppen und am Wasserkran vor dem Bw-Schuppen. Zum
        genauen Aufstellen eine Lok auswählen und den Wasserkran anklicken.
        Lokdienste gibt es nur im Stillstand ohne Fahrstraße; die Lok bewegt
        sich währenddessen nicht.
      </p>
    </Section>
  );
}

export function CargoSection() {
  return (
    <Section title="Wagen beladen und abholen">
      <p>
        Jeder Wagen hat einen Auftrag (Reiter „Aufträge“). Wagen vollständig in
        die passende Ladezone von Säge oder Schotterwerk stellen, anhalten,
        Fahrstraße auflösen und „Ladearbeiten starten“. Während der Ladearbeit
        sind Bewegen, Kuppeln und Trennen gesperrt.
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
