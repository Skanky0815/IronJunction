import { Section } from './Figure';

export function LoadingSection() {
  return (
    <Section title="Transportaufträge und Ladearbeit">
      <WagonAssignments />
      <ol>
        <li>
          Wähle einen Wagen und lies im Inspektor den nächsten Lade- oder
          Entladeort. Halte Shift gedrückt, um Wagennummern, Ziele und Ladezonen
          gemeinsam zu sehen.
        </li>
        <li>
          Stelle den Wagen vollständig in die markierte Zone und kupple ihn ab.
          Nach fünf Minuten ohne Lok beginnt die Ladearbeit innerhalb der
          Verladezeit. Bei einer Verladung mit Lok folgst du stattdessen dem
          Hinweis „Ladearbeiten starten“.
        </li>
      </ol>
      <p>
        Im Rangierauftrag stellt „Zum Beladen abstellen“ oder „Zum Entladen
        abstellen“ die Wagen ab und gibt die Lok frei. Während der Ladearbeit
        sind Bewegen und Trennen gesperrt. Wie du fertige Wagen übergibst, steht
        unter „Betrieb → Übergaben mit Nachbarbahnhöfen“.
      </p>
      <LoadingDelays />
    </Section>
  );
}

function WagonAssignments() {
  return (
    <p>
      <b>Wagen zuweisen.</b> In Kleinwalde sind die Zustellungen vorgegeben. Im
      Westhafen bleiben die beiden vom Dg gebrachten Kohlewagen für die
      Rückfahrt nach Falkenried reserviert. Stelle sie beladen auf G6 bereit.
      Gibt es in der Kopfzeile „Aufträge“, öffne dort „Transporte“. Gleiche
      Fracht mit gleichem Ziel steht auf einer gemeinsamen Karte. Öffne den
      Teilauftrag, wähle über „Wagen zuweisen“ einen passenden Leerwagen und
      bestätige die Menge. Für Bier brauchst du einen bayerischen oder Esslinger
      Bierwagen. Für die Restmenge kannst du weitere Wagen einplanen.
    </p>
  );
}

function LoadingDelays() {
  return (
    <p>
      <b>Der Wagen wartet?</b> Prüfe den Ladebalken im Inspektor und unter
      „Betriebe“ die verfügbaren Kolonnen. Jede Kolonne bedient einen Wagen. Im
      Westhafen können an der Kohleverladung und am Ladehof jeweils bis zu acht
      Kolonnen gleichzeitig arbeiten. Kohle für das Bw kannst du auf beiden
      Kohlegleisen zustellen. Bei leerem Vorrat, vollem Ziellager oder
      Ladeschluss ruht die Arbeit. Kuppelst du zu früh wieder an, bleibt die
      bereits umgeschlagene Menge erhalten. Stelle den Wagen für den Rest erneut
      ab. Prüfe nach Abschluss den nächsten Auftrag, bevor du den Wagen abholst.
    </p>
  );
}
