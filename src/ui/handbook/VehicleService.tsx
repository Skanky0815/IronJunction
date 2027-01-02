import { Damage, Rescue } from './DamageSection';
import { SupplyGauge } from '../app/LocomotiveSupplies';
import { Section } from './Figure';

export function ServiceSection() {
  return (
    <Section title="Lokdienst">
      <p>
        Prüfe im Lokstatus Vorräte und Zustand. Gibt es ein Bahnbetriebswerk
        (Bw), halte Shift gedrückt, um die verfügbaren Versorgungs- und
        Wartungsplätze auf der Karte zu sehen.
      </p>
      <SupplyExample />
      <ServiceApproach />
      <Supply />
      <CoalService />
      <OutdoorService />
      <Maintenance />
      <Damage />
      <Rescue />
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
      gesperrt. Nach jedem Dienst erhältst du eine Meldung vom Lokführer.
    </p>
  );
}

function Supply() {
  return (
    <>
      <h3>Sand, Wasser und Kohle</h3>
      <p>
        Plane die Reihenfolge von Sandturm, Wasserkran und Bekohlung im
        Rangierauftrag. Die T 0 fasst 1,5 m³ Wasser und 0,5 t Kohle. Die T 1
        fasst 2,5 m³ Wasser und 0,8 t Kohle, die T 2 der Normalbauart 3 m³ und 1
        t. Bei den T 3 aus Mecklenburg und Oldenburg planst du mit 4 m³ Wasser
        und 1 t Kohle. T 4.2 und T 4.3 fassen je 4,5 m³ Wasser und 1,3 t Kohle.
        T 4.1, T 7 und T 8 fassen je 5 m³ Wasser. T 4.1 und T 7 nehmen je 1,5 t
        Kohle mit, die T 8 nur 1,4 t. Die T 10 erreicht 100 km/h. Plane mit 7,5
        m³ Wasser und 3 t Kohle auf längeren Strecken Versorgungshalte ein. Die
        mecklenburgische T 4 erreicht 45 km/h und führt 5,1 m³ Wasser und 1,5 t
        Kohle mit. Die sächsische IV T fasst 7,5 m³ Wasser und 1,6 t Kohle, die
        V T 5 m³ und 1,5 t, die XI HT 8 m³ Wasser und 3 t Kohle. Der Tender der
        sächsischen XVIII H fasst 31 m³ Wasser und 7 t Kohle. Die G 12.1 fasst
        21,5 m³ Wasser, die G 12 nur 20 m³. Beide sächsischen XIII H fassen 21
        m³. Die Bauart von 1917 fährt bis 60 km/h, die spätere bis 65 km/h.
      </p>
      <SandService />
      <WaterService />
    </>
  );
}

function SandService() {
  return (
    <p>
      <b>Besanden</b> dauert 30 Sekunden. Alle Sandtürme eines Bahnhofs teilen
      sich den Sandvorrat. Die Lok übernimmt so viel Sand, wie ins Fahrzeug
      passt und im Bw vorrätig ist. Ein Kilogramm kostet 2 Pfennig. „Besandung
      abbrechen“ beendet den Vorgang kostenfrei. Den Lagerbestand findest du in
      der Betriebsübersicht. Beim Fahren wird kein Sand verbraucht.
    </p>
  );
}

function WaterService() {
  return (
    <p>
      <b>Wasserfassen</b> dauert 45 Sekunden. Du hörst das Wasser, sobald der
      Ausleger eingeschwenkt ist. Im Bw Westhafen liegt der Wasserkran am
      Behandlungsgleis neben der Bekohlung. Der Wasserturm bei der Lokleitung
      dient zur Orientierung. Für den gemeinsamen Kran von P3 und P4 stellst du
      die Handweichen zum gewünschten Gleis. Der Kran bedient jeweils eine Lok.
      Die Laterne am Kran zeigt Rot, solange der Ausleger über dem Gleis steht,
      und Weiß, sobald er wieder parallel zum Gleis steht.
    </p>
  );
}

function CoalService() {
  return (
    <p>
      <b>Bekohlen.</b> Wähle die abgekuppelte Lok und klicke auf den Kran. Die
      Lok hält mit dem Kohlekasten unter dem Ausleger. In Westhafen steht der
      Kran am Behandlungsgleis. Stelle Kohlewagen auf der anderen Seite des
      Bansens im markierten Abschnitt der „Kohleanlieferung“ ab. Ohne
      ausgewählte Lok zeigt ein Klick auf den Kran den Vorrat im Bansen. Mehrere
      Kräne können sich einen Vorrat teilen. Alle 30 Sekunden bringt ein Hunt
      bis zu 250 Kilogramm Kohle. Beim Ausschütten hörst du die Kohle poltern
      und der Kohlebalken steigt. Die Bekohlung endet, wenn der Kohlenkasten
      voll oder der Bansen leer ist. Unter „Kasse → Kohle“ siehst du je Bansen
      den Vorrat und geplante Lieferungen. Wähle beim Kauf im Nachbarbahnhof den
      Zielbansen, wenn mehrere erreichbar sind. Die Kohle wandert aus dem Wagen
      ins Lager und von dort in die Lok.
    </p>
  );
}

function OutdoorService() {
  return (
    <>
      <h3>Aschkasten und Rauchkammer</h3>
      <p>
        Pro Kilogramm verbrannter Kohle sammeln sich 100 g Schlacke im
        Aschkasten und 20 g Flugasche (Lösche) in der Rauchkammer. Die Balken
        reichen bis zur Grenze von 40 kg Schlacke oder 8 kg Lösche. Ab der
        Hälfte zieht die Lok schlechter, an der Grenze bleibt sie liegen. Plane
        für beide Arbeiten getrennte Halte ein.
      </p>
      <ol>
        <li>
          <b>Entschlacken.</b> Wähle die gewünschte Schlackengrube auf der
          Karte. Nach 60 Sekunden ist der Aschkasten leer.
        </li>
        <li>
          <b>Rauchkammer reinigen.</b> Wähle den Rauchkammerplatz am Gestell
          oder an der Lore als Ziel. Die Reinigung startet am Halt automatisch
          und dauert zwei Minuten.
        </li>
      </ol>
      <p>
        Der jeweilige Balken sinkt während der Arbeit. Bei Abbruch bleibt die
        gesamte Menge in der Lok. Zustand und Wartungstermin bleiben gleich.
      </p>
    </>
  );
}

function Maintenance() {
  return (
    <>
      <h3>Reparatur und fällige Wartung</h3>
      <p>
        „Zufahrt“ führt zum Behandlungsgleis. In Westhafen führt die Umfahrung
        zu Stand 2. Die Nummern stehen über den Toren. Auf Gleis 6 liegt der
        Rauchkammerplatz hinter der Schlackegrube an der H-Tafel. Stelle die Lok
        allein ganz auf die Bühne und löse die Fahrstraße auf. Wähle am
        Bühnenrand einen Stand oder „Bühne um 180° drehen“ zum Wenden. Warte auf
        „Drehscheibe verriegelt“.
      </p>
      <p>
        Reparatur und Wartung gibt es nur im Lokschuppen. Die Lok muss
        vollständig auf dem Standgleis im Wartungsbereich stehen. Wähle das
        Standgleis mit „Fahrziel setzen“ oder starte „Reparieren“ im Lokstatus,
        wenn die Lok bereits dort steht. Wähle die Lok im Schuppen aus, um unter
        das Dach zu sehen.
      </p>
      <p>
        Nach 4 Stunden Fahrt, 80 km oder bei weniger als 70 % Zustand ist die
        Wartung fällig. Bis dahin zeigt der Lokstatus die verbleibende Zeit und
        Strecke. Bei Fälligkeit verdreifacht sich der Verschleiß und „Wartung
        und Reparatur“ dauert 10 Minuten. Sind alle Plätze belegt, rücken
        wartende Loks automatisch nach. Wer den Stand verlässt, verliert seinen
        Warteplatz.
      </p>
    </>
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

function SupplyExample() {
  return (
    <figure className="hb-figure hb-supplies">
      <dl className="specs">
        <SupplyGauge
          label="Kohlevorrat"
          value={1200}
          capacity={2000}
          unit="kg"
        />
        <SupplyGauge
          label="Wasservorrat"
          value={500}
          capacity={5000}
          unit="l"
        />
        <SupplyGauge label="Sandvorrat" value={60} capacity={80} unit="kg" />
      </dl>
      <figcaption>
        Beispiel vor einer längeren Fahrt. Der Wassertank ist nur noch zu 10 %
        gefüllt. Plane zuerst einen Halt am Wasserkran ein.
      </figcaption>
    </figure>
  );
}
