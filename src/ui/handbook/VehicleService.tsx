import { Section } from './Figure';

export function ServiceSection() {
  return (
    <Section title="Lokdienst">
      <p>
        Unter „Lokdienst · Reparatur und Versorgung“: „Bekohlen · 30 s“ und
        „Reparieren · 120 s“ nur für die einzelne Lok im Lokschuppen, „Wasser
        fassen · 45 s“ im Schuppen und am Wasserkran des Bahnsteigs Gl1.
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
        zu beiden Gleisenden) und unter „Übergabe“ mit „Abholung melden“ an die
        G 8.1 übergeben.
      </p>
    </Section>
  );
}

const PLANNED_KEYS: [string, string][] = [
  ['W A S D / Pfeiltasten', 'Karte verschieben'],
  ['+ / −', 'Zoomen'],
  ['Leertaste', 'Simulation pausieren'],
  ['Z', 'Fahrziel setzen (dann Gleis anklicken)'],
  ['H', 'Anhalten (Betriebsbremsung)'],
  ['R', 'Richtung wechseln'],
  ['K', 'Ankuppeln'],
  ['T', 'Zwischen Rangier- und Zugfahrt wechseln'],
  ['Tab', 'Nächstes Fahrzeug auswählen'],
];

export function KeyboardSection() {
  return (
    <Section title="Tastatursteuerung (geplant)">
      <p>
        Noch nicht verfügbar; vorgesehen in Issue #12. Geplante Belegung,
        Änderungen vorbehalten:
      </p>
      <dl className="hb-keys">
        {PLANNED_KEYS.map(([key, action]) => (
          <div key={key}>
            <dt>
              <kbd>{key}</kbd>
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
