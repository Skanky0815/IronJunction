import { Section } from './Figure';

export function LoadingSection() {
  return (
    <Section title="Transportaufträge und Ladearbeit">
      <WagonAssignments />
      <LoadingSteps />
      <p>
        Im Rangierauftrag stellt „Zum Beladen abstellen“ oder „Zum Entladen
        abstellen“ die Wagen ab und gibt die Lok frei. Während der Ladearbeit
        sind Bewegen und Trennen gesperrt. Wie du fertige Wagen übergibst, steht
        unter „Betrieb → Übergaben mit Nachbarbahnhöfen“.
      </p>
      <PartialLoads />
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
      bestätige die Höchstmenge. Oder wähle einen freien Leerwagen und lege im
      Inspektor unter „Beladen bei …“ Betrieb, Ware und Abnehmer fest. Das geht
      auch, wenn das Lager noch leer ist. Für Bier brauchst du einen Bierwagen.
      Den Dresdner BI mit Bremserhaus kannst du in Sachsen kaufen. Für die
      Restmenge kannst du weitere Wagen einplanen.
    </p>
  );
}

function PartialLoads() {
  return (
    <p>
      <b>Teilmengen.</b> Ein bereitgestellter Wagen lädt, was im Lager liegt,
      und wird mit neuer Ware weiter gefüllt. Reicht dir die Ladung, wähle im
      Inspektor „Beladung abschließen“. Der Rest wird für andere Wagen frei.
      Schüttgut wie Kohle und Schotter lädt der Betrieb erst, wenn der Vorrat
      für den ganzen Wagen reicht. Ist beim Empfänger nur wenig Platz, wird so
      viel entladen, wie passt. Mit „Entladung unterbrechen“ bekommst du den
      Wagen samt Restladung frei und kannst ihn später erneut zustellen.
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

function LoadingSteps() {
  return (
    <ol>
      <li>
        Wähle einen Wagen und lies im Inspektor den nächsten Lade- oder
        Entladeort. Halte Shift gedrückt, um Wagennummern, Ziele und Ladezonen
        gemeinsam zu sehen.
      </li>
      <li>
        Stelle den Wagen ganz in die markierte Zone und kupple ihn ab. Innerhalb
        der Verladezeit beginnt die Arbeit nach fünf Minuten ohne Lok.
      </li>
      <li>
        Am Sägewerk Falkenried entlädst du Stückgut hinten Richtung Prellbock.
        Vorn am Holzkran bleibt die Lok für Schnittholz auf Flach- und
        Rungenwagen angekuppelt. Wähle die Lok als Rangierfahrt und klicke auf
        den Kranmast oder „Ladearbeiten starten“. Wie an der Schotterschütte
        rückt die Lok Wagen für Wagen nach.
      </li>
    </ol>
  );
}
