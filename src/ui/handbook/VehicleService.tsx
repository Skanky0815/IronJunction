import { Section } from './Figure';

export function ServiceSection() {
  return (
    <Section title="Lokdienst">
      <ServiceApproach />
      <Supply />
      <CoalService />
      <OutdoorService />
      <Maintenance />
    </Section>
  );
}

function ServiceApproach() {
  return (
    <p>
      Wähle eine einzelne Lok ohne Wagen im Rangierbetrieb. Klicke auf den
      gewünschten Stand oder plane mehrere Dienste als Rangierauftrag. Die Lok
      richtet sich selbst aus. Sobald sie steht und der Fahrweg freigegeben ist,
      beginnt die Versorgung automatisch. Stelle die Handweichen auch bei
      automatischem Stellwerk selbst. Im Handbetrieb musst du den Fahrweg
      freigeben. „Anhalten“ oder ein neues Ziel hebt den vorgemerkten Dienst
      auf. Während der Arbeit sind Fahren, Richtungswechsel und Kuppeln
      gesperrt. Der Lokführer meldet den Abschluss jedes Dienstes über Funk.
    </p>
  );
}

function Supply() {
  return (
    <>
      <h3>Bw-Gleis 1 · Sand, Wasser und Kohle</h3>
      <p>
        In Kleinwalde gibt es keine Lokversorgung. Stelle im Bw Falkenried W10
        und W14 gerade. Zum Schuppen hin folgen Sandturm, Wasserkran und
        Bekohlung. Die T 3 startet mit halb gefüllten Vorräten. Bei
        Schlepptenderloks gehen Wasser und Kohle in den Tender.
      </p>
      <p>
        <b>Besanden</b> dauert 30 Sekunden. Die Lok übernimmt so viel Sand, wie
        ins Fahrzeug passt und im Bw vorrätig ist. Ein Kilogramm kostet 2
        Pfennig. „Besandung abbrechen“ beendet den Vorgang kostenfrei. Den
        Lagerbestand findest du in der Betriebsübersicht. Beim Fahren wird kein
        Sand verbraucht.
      </p>
      <p>
        <b>Wasserfassen</b> dauert 45 Sekunden. Der Wasserbalken steigt beim
        Füllen. Die Laterne am Kran zeigt Rot, solange der Ausleger über dem
        Gleis steht, und Weiß, sobald er wieder parallel zum Gleis steht.
      </p>
    </>
  );
}

function CoalService() {
  return (
    <>
      <p>
        <b>Bekohlen</b> ist rund um die Uhr möglich. Der Kohlenbansen fasst 20
        Tonnen und enthält anfangs 8 Tonnen. Alle 30 Sekunden bringt ein Hunt
        bis zu 250 Kilogramm. Beim Ausschütten steigt der Kohlebalken. Die
        Bekohlung endet, wenn der Kohlenkasten voll oder der Bansen leer ist.
      </p>
      <p>
        <b>Kohle anliefern</b> geht über das Nachfüllgleis. Die Kohle wandert
        aus dem Wagen ins Lager und von dort in die Lok. Stelle W10 gerade, W14
        auf Abzweig und W21 nach rechts. Stelle die Kohlewagen aus Lindenau mit
        passendem Auftrag vollständig in die Ladezone am Bansen und kupple die
        Lok ab. Nach fünf Minuten ohne Lok beginnt die Entladung zwischen 10 und
        15 Uhr, sobald Lagerplatz und Arbeitskolonne frei sind.
      </p>
    </>
  );
}

function OutdoorService() {
  return (
    <>
      <h3>Bw-Gleis 4 · Zwei getrennte Halte</h3>
      <p>
        Stelle W10 gerade, W14 auf Abzweig und W21 gerade. Für beide Dienste
        nacheinander wählst du im Rangierauftrag zuerst die Grube und dann das
        Gestell am Gleisende.
      </p>
      <ol>
        <li>
          <b>Entschlacken.</b> Pro Kilogramm verbrauchter Kohle fallen 100 g
          Schlacke an. Die Menge steht im Lokstatus. Klicke auf die Grube oder,
          wenn die Lok schon darüber steht, im Lokstatus auf „Entschlacken“.
          Nach 60 Sekunden ist der Aschkasten leer. Bei Abbruch bleibt die
          Schlacke in der Lok. Der Wartungstermin ändert sich dadurch nicht.
        </li>
        <li>
          <b>Rauchkammer warten.</b> Klicke hinter der Grube auf das Gestell,
          die Lore oder das offene Gleisende beim Wasserturm. Die Lok fährt an
          den Rauchkammerplatz Süd. Der Heizer reinigt die Rauchkammer während
          der Reparatur. Die Restzeit steht im Lokstatus. Der Aschkasten bleibt
          dabei unverändert.
        </li>
      </ol>
    </>
  );
}

function Maintenance() {
  return (
    <>
      <h3>Reparatur und fällige Wartung</h3>
      <p>
        Am Rauchkammerplatz und hinten auf beiden Schuppengleisen muss die
        einzelne Lok vollständig im Stand stehen. Wähle den Stand mit „Fahrziel
        setzen“ oder starte „Reparieren · 120 s“ im Lokstatus. Auf Gleis 4 trägt
        der Knopf den Zusatz „Rauchkammer“. Wähle die Lok im Schuppen aus, um
        unter das Dach zu sehen.
      </p>
      <p>
        Nach 4 Stunden Fahrt, 80 km oder bei weniger als 70 % Zustand ist die
        Wartung fällig. Bis dahin zeigt der Lokstatus die verbleibende Zeit und
        Strecke. Bei Fälligkeit verdreifacht sich der Verschleiß und „Wartung
        und Reparatur“ dauert 10 Minuten. Zwei Loks können gleichzeitig in
        Arbeit sein. Weitere Loks rücken automatisch nach. Wer den Stand
        verlässt, verliert seinen Warteplatz.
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
