import type { GameState } from '../../shared/types';
import { VehiclePortrait } from '../VehiclePortrait';
import { CouplingMarks } from './CouplingMarks';
import { Section } from './Figure';

function Portraits({
  state,
  kind,
}: {
  state: GameState;
  kind: 'locomotive' | 'wagon';
}) {
  const vehicles = Object.values(state.vehicles).filter((v) => v.kind === kind);
  const first = vehicles[0];
  if (!first) return null;
  const other = vehicles.find((v) => v.model !== first.model);
  const examples = kind === 'wagon' && other ? [first, other] : [first];
  return (
    <div className="hb-figures hb-portraits">
      {examples.map((vehicle) => (
        <figure key={vehicle.id} className="hb-figure">
          <VehiclePortrait vehicle={vehicle} />
        </figure>
      ))}
    </div>
  );
}

function ChooseDestination() {
  return (
    <li>
      Unter „Fahrauftrag“ die Betriebsart wählen, dann „Fahrziel setzen“ und das
      Ziel anklicken; der Hinweis am Zeiger nennt die Aktion: fahren, ankuppeln,
      ausziehen, versorgen, entschlacken oder reparieren. Ein Paket mit Plus
      oder Minus zeigt an, dass ein Wagen mit offenem Auftrag am Fahrziel
      vollständig in seiner Ladezone stehen würde.
    </li>
  );
}

export function SelectSection({ state }: { state: GameState }) {
  return (
    <Section title="Lok auswählen und fahren" open>
      <Portraits state={state} kind="locomotive" />
      <ol>
        <li>Lok auf der Karte anklicken oder mit der Taste N wählen.</li>
        <ChooseDestination />
        <li>
          Die Lok sichert den Fahrweg, beschleunigt und bremst selbst. Vor Halt
          zeigenden Signalen wartet sie mit vorgemerktem Ziel.
        </li>
        <li>
          Die Zielanzeige nennt zugleich den Fahrzustand oder Wartegrund, etwa
          ein belegtes Gleis oder ein Halt zeigendes Signal.
        </li>
        <li>
          Das Feld „Fahrtziel“ nennt Zielgleis, Haltetafel oder Kuppelziel; die
          Karte markiert die Zielposition, solange die Lok ausgewählt ist. Ein
          Signalhalt erscheint nur als Zwischenhalt.
        </li>
      </ol>
      <DrivingNotes />
    </Section>
  );
}

function DrivingNotes() {
  return (
    <p>
      „Anhalten“ löst eine Betriebsbremsung aus. Liegt ein Ziel hinter der Lok,
      wechselt sie selbst die Fahrtrichtung; eine fahrende Lok hält dafür vorher
      mit Betriebsbremsung an. Für einen Richtungswechsel im Stillstand gibt es
      zusätzlich die Taste R; die Belegung kannst du in den Optionen ändern.
      Fahrstraßen stellst und löst du im Stellwerk. Zugmasse und Ladung
      bestimmen Beschleunigung und Bremsweg; plane mit schweren Verbänden mehr
      Abstand ein.
    </p>
  );
}

function WhistleHelp() {
  return (
    <p>
      Beim Anfahren pfeift die Lok: kurz vor einer Rangierfahrt, lang vor einer
      Zugfahrt. Mit P (kurz) und L (lang) lässt du die ausgewählte Lok selbst
      pfeifen, auch wenn gerade eine andere Lok pfeift. Je näher die Kamera,
      desto lauter und heller klingt sie; weit außerhalb des Bildes ist sie
      still. Im Stand hörst du gelegentlich die Luftpumpe. Beim Anfahren zischt
      die Zylinderentwässerung und die Puffer der Wagen schlagen nacheinander
      an. Unter Last hörst du die Dampfschläge. An Doppelschwellen hörst du jede
      Achse einzeln klacken, auch beim Ausrollen. Beim Bremsen schleifen die
      Klötze und können kurz vor dem Halt quietschen. Auf Weichen und in engen
      Bögen können die Räder quietschen. Am Herzstück einer Weiche schlägt jede
      Achse kräftiger an. Auf Stahlbrücken dröhnt das Gleis, bis die letzte
      Achse die Brücke verlässt. Am Bahnsteig hörst du beim Fahrgastwechsel
      Türen, Schritte und Gepäckkarren. Schaffnerpfiff und zuschlagende Türen
      kündigen die Abfahrt an. Weichenzungen und Signalflügel schlagen in der
      Endlage an. Den Schrankenantrieb hörst du in beiden Richtungen, die Glocke
      nur beim Schließen. Die Kirchturmuhr hörst du auch am Kartenrand. Sie
      schlägt zur vollen Stunde. Mittags und um 18 Uhr folgt nach einer kurzen
      Pause das Geläut. Unter „Optionen → Audio“ regelst du Kirchenglocken und
      Ortsgeräusche mit „Umgebung &amp; Natur“. „Züge und Schranken“ regelt auch
      die Lautstärke im Bahnbetriebswerk.
    </p>
  );
}

export function ModeSection() {
  return (
    <Section title="Rangierfahrt und Zugfahrt">
      <p>
        <b>Rangierfahrt</b>: höchstens 5 m/s, folgt Gleissperrsignalen, darf in
        besetzte Gleise und hält selbsttätig 1 m vor den Puffern (Kuppelpunkt).
        Rangierhalttafeln Ra 10 beenden die Fahrt.
      </p>
      <p>
        <b>Zugfahrt</b>: folgt Hauptsignalen, braucht freie Blöcke und endet an
        der Halttafel bzw. vor dem nächsten Hauptsignal. Anschlüsse und
        Lokschuppen sind nur als Rangierfahrt erreichbar. Zugfahrten mit Wagen
        tragen hinten am letzten Wagen zwei rot-weiße Tafeln und eine runde rote
        Schlussscheibe am rechten Puffer. Ist die Lok das letzte Fahrzeug, bei
        einer Leerfahrt oder beim Schieben, zeigt sie hinten zwei rote Lampen.
        Die Kennzeichnung folgt dem aktuellen Zugende; beim Rangieren und an
        abgetrennten Wagen ohne Lok wird sie ausgeblendet.
      </p>
      <p>
        Die Betriebsart lässt sich nur ändern, solange keine Fahrstraße
        festgelegt ist.
      </p>
      <WhistleHelp />
    </Section>
  );
}

export function CouplingSection({ state }: { state: GameState }) {
  return (
    <Section title="Kuppeln und Trennen">
      <Portraits state={state} kind="wagon" />
      <p>
        Fahre als Rangierfahrt an die Wagen heran. Drücke nach dem Halt K, um
        anzukuppeln. Die Taste erkennt Wagen an beiden Enden des Verbands. Wähle
        in der Verbandsliste „Hier trennen“, um die Wagen hinter dem gewählten
        Fahrzeug abzustellen. Ein Drehschemelpaar (HH oder Hrz) bleibt zusammen.
      </p>
      <CouplingMarks />
      <p>
        Bei stehendem, ausgewähltem Verband siehst du beim Heranzoomen die
        Kuppelstellen. Zeige auf die Kupplung, um die mögliche Aktion zu sehen.
        Unter „Optionen → Karte & Hilfen“ kannst du die Marken ausblenden. Die
        Kupplungen bleiben anklickbar.
      </p>
      <p>
        Sobald die Kupplung klackt, kannst du Fritz auf dem Rückweg direkt zur
        nächsten Kuppel- oder Trennstelle schicken. Wähle „Fahrziel setzen“, um
        die nächste Fahrt vorzumerken. Die Lok fährt nach seiner Rückmeldung bei
        freiem Fahrweg und gültiger Freigabe an. Ein neues Ziel ersetzt das
        alte. „Fahrauftrag abbrechen“, erneutes Kuppeln oder Trennen und der
        Start eines Rangierauftrags löschen die Vormerkung.
      </p>
    </Section>
  );
}
