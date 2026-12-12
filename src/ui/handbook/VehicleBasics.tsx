import type { GameState } from '../../shared/types';
import { VehiclePortrait } from '../VehiclePortrait';
import { Section } from './Figure';

function Portraits({ state, ids }: { state: GameState; ids: string[] }) {
  return (
    <div className="hb-figures hb-portraits">
      {ids
        .filter((id) => state.vehicles[id])
        .map((id) => (
          <figure key={id} className="hb-figure">
            <VehiclePortrait vehicle={state.vehicles[id]} />
          </figure>
        ))}
    </div>
  );
}

export function SelectSection({ state }: { state: GameState }) {
  return (
    <Section title="Lok auswählen und fahren" open>
      <Portraits state={state} ids={['lok-01']} />
      <ol>
        <li>Lok auf der Karte anklicken oder mit der Taste N wählen.</li>
        <li>
          Unter „Fahrauftrag“ die Betriebsart wählen, dann „Fahrziel setzen“ und
          das Ziel anklicken; der Hinweis am Zeiger nennt die Aktion: fahren,
          ankuppeln, laden, ausziehen, versorgen oder reparieren.
        </li>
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
      <T3AnimationNote />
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
    </Section>
  );
}

export function CouplingSection({ state }: { state: GameState }) {
  return (
    <Section title="Kuppeln und Trennen">
      <Portraits state={state} ids={['wagen-01', 'wagen-04']} />
      <p>
        Bis an die Wagen heranfahren; nach dem Halt vor belegtem Gleis mit K
        ankuppeln. In der Verbandsliste trennt „Hier trennen“ hinter dem
        gewählten Fahrzeug; die abgekuppelten Wagen bleiben stehen. Bei
        Rangierfahrten fährt Rangierer Fritz auf dem Wagen mit, der am weitesten
        von der Lok entfernt ist, ohne Wagen auf dem Rangierertritt der Lok. Zum
        Trennen oder Ankuppeln steigt er ab, geht zur Kuppelstelle, bückt sich
        unter den Puffer und kuppelt; erst dann sind die Wagen getrennt oder
        verbunden. Danach steigt er auf den nun äußersten Wagen oder den Tritt
        der Lok und meldet sich. Bis dahin nimmt der Zug keine Fahrbefehle an.
        Ohne Trittbühne wird sofort gekuppelt. Bei gewähltem, stehendem Verband
        zeigt die Karte vergrößert runde Marken an den Kupplungen: rot trennt
        dort, grün kuppelt den berührenden Verband, auch hinter der Lok. Beim
        Überfahren nennt ein Schild die Aktion, etwa „Wagen ankuppeln“; fehlt
        es, ist der andere Verband gerade beschäftigt. Unter Optionen → Karte &
        Hilfen blendet „Kuppelstellen“ die Marken aus; die Kupplungen bleiben
        trotzdem klickbar. Auch die Taste K erkennt berührende Wagen an beiden
        Enden. Fahrzeugnummern bleiben beim Kuppeln und Trennen erhalten. Das
        HH-Drehschemelpaar wird gemeinsam gekauft und bewegt; zwischen seinen
        beiden Wagen gibt es keine Trennstelle. Seine gemeinsame Langholzladung
        fasst bis zu 30 t.
      </p>
    </Section>
  );
}

function T3AnimationNote() {
  return (
    <p>
      Bei der T 3 folgen Räder und Gestänge der Fahrt. Wasser- und Kohledeckel
      öffnen beim jeweiligen Lokdienst und schließen danach. Rauch ist noch
      nicht dargestellt.
    </p>
  );
}
