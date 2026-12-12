import { Section } from './Figure';

export function ServiceSection() {
  return (
    <Section title="Lokdienst">
      <ServiceApproach />
      <WaterService />
      <CoalService />
      <ServiceNotes />
    </Section>
  );
}

function ServiceApproach() {
  return (
    <>
      <p>
        Eine einzelne Lok ohne Wagen auswählen und im Rangierbetrieb auf den
        Wasserkran oder die Bekohlung vor dem Lokschuppen klicken. Die Lok fährt
        mit ihrem passenden Füllpunkt an den Kran. Sobald sie genau in Position
        steht und der Fahrweg freigegeben ist, beginnt die Versorgung
        automatisch. Steht sie bereits passend, startet sie direkt. T3 und T11
        nutzen ihren eigenen Vorratskasten, die G8.1 ihren Tender.
      </p>
      <p>
        Signale, belegte Gleise und Weichensperren gelten auch für diese
        Anfahrt. Im Handbetrieb den Fahrweg freigeben; die Dreiwegweiche W10/W14
        auf das gewünschte Schuppengleis stellen. „Anhalten“ oder ein neues
        Fahrziel bricht den vorgemerkten Versorgungsauftrag ab. Während des
        Lokdienstes sind Fahren, Richtungswechsel und Kuppeln gesperrt.
      </p>
    </>
  );
}

function WaterService() {
  return (
    <>
      <p>
        Wasserfassen dauert 45 Sekunden einschließlich Ausschwenken und
        Zurückschwenken. Der Wasserbalken steigt während des Füllens stetig.
        Wasser gibt es ausschließlich am Wasserkran. Die Laterne zeigt weiß bei
        gleisparallelem Ausleger und rot über dem Gleis.
      </p>
    </>
  );
}

function CoalService() {
  return (
    <>
      <p>
        Der Kohlenbansen fasst 20 Tonnen und startet mit 8 Tonnen. Ein Hunt
        bringt bis zu 250 Kilogramm in einem 30-Sekunden-Zyklus. Der Kohlebalken
        steigt beim Ausschütten; der Bansenvorrat sinkt um dieselbe Menge.
        Weitere Zyklen folgen, bis der Kohlenkasten voll oder der Bansen leer
        ist. Ohne Vorrat beginnt keine Bekohlung.
      </p>
      <p>
        Nachschub kommt mit Kohlewagen aus Lindenau. Offene Kohlewagen mit
        passendem Auftrag vollständig in die Entladezone auf dem Gleis neben dem
        Bansen stellen, anhalten, Fahrstraße auflösen und „Ladearbeiten
        starten“. Die Kohle wandert aus dem Wagen ins Lager und von dort in die
        Lok. Bansenvorrat und Transporte stehen in der Betriebsübersicht.
      </p>
    </>
  );
}

function ServiceNotes() {
  return (
    <>
      <p>
        Die T3 startet mit halb gefüllten Wasser- und Kohlevorräten. Die nächste
        Wartung steht im Lokstatus unter den Vorräten. Der Sandvorrat wird
        ebenfalls angezeigt; er wird derzeit nicht verbraucht und muss noch
        nicht nachgefüllt werden. „Reparieren · 120 s“ erscheint dort, sobald
        die einzelne Lok vollständig im hinteren Bereich des Lokschuppens steht.
        Ein Klick mit „Fahrziel setzen“ auf diesen Bereich fährt die Lok hinein
        und beginnt die Reparatur. Ist Wartung fällig (nach 4 h Fahrt, 80 km
        oder unter 70 % Zustand), wird daraus „Wartung und Reparatur · 10 min“.
        Die Werkstatt hat zwei Plätze; weitere Loks am Stand warten in
        Reihenfolge und beginnen automatisch, wer den Stand verlässt, verliert
        seinen Platz. Bei Spielpause pausieren auch Versorgung und Animation.
      </p>
    </>
  );
}

export function CargoSection() {
  return (
    <Section title="Wagen beladen und abholen">
      <p>
        Jeder Wagen hat einen Auftrag (Reiter „Aufträge“). Wagen vollständig in
        die passende Ladezone am Sägewerk, Güterschuppen oder Kohlenbansen
        stellen und ohne Lok abstellen: Nach fünf Spielminuten Stillstand
        beginnen Be- oder Entladen von selbst, sobald Lager und Verladezeit es
        zulassen. Einen Startknopf gibt es dort nicht; der Rangierschritt „Zum
        Beladen/Entladen abstellen“ stellt die Wagen ab und gibt die Lok frei.
        Ein- und ausblenden lässt sich die Markierung unter „Optionen → Karte &
        Hilfen → Ladezonen“. Während der Ladearbeit sind Bewegen und Trennen
        gesperrt. Ankuppeln einer Lok unterbricht die Ladearbeit: Umgeschlagenes
        bleibt, der Rest bleibt offen und beginnt nach erneutem Abstellen
        wieder. Am Schotterwerk lädt die Lok selbst mit „Ladearbeiten starten“.
      </p>
      <p>
        Fertige Wagen ohne Lok auf einem Übergabegleis abstellen (90 m Abstand
        zu beiden Gleisenden) und im Wageninspektor mit „Zur Abholung melden“ an
        die wartende Übergabelok übergeben.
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
