import { Section } from './Figure';
import { LeverFigures, TurnoutFigures } from './LeverFigures';
import { DistantAndGroundFigures, MainSignalFigures } from './SignalFigures';
import { MarkerFigures } from './MarkerFigures';
import { SwitchEquipmentFigures } from './SwitchEquipmentFigures';

export function OverviewSection() {
  return (
    <Section title="Ablauf auf einen Blick" open>
      <ol>
        <li>Stellwerk öffnen (Fw, Fo oder Ai) und Weichen stellen.</li>
        <li>
          Grünen Fahrstraßenknebel umlegen, um den Fahrweg zu sperren. Beide
          Signale bleiben auf Halt.
        </li>
        <li>
          Zum Rangieren das Gleissperrsignal ziehen, für eine Zugfahrt danach
          das Hauptsignal. Bei <b>RANGIEREN</b> ist das Zielgleis belegt. Du
          kannst bis zum ersten Wagen fahren, das Hauptsignal bleibt auf Halt.
        </li>
        <li>
          Lok fährt selbstständig; vor Halt zeigenden Signalen wartet sie mit
          vorgemerktem Ziel.
        </li>
        <li>
          Danach Fahrstraße auflösen; im Automatikmodus geschieht das selbst.
        </li>
      </ol>
      <p>
        Im Automatikmodus stellt das Stellwerk Weichen und Fahrstraßen für jeden
        Fahrauftrag selbst; im manuellen Modus bedienst du Weichen- und
        Signalhebel selbst.
      </p>
    </Section>
  );
}

export function LeverSection() {
  return (
    <Section title="Weichen und Hebel">
      <LeverFigures />
      <TurnoutFigures />
      <SwitchEquipmentFigures />
      <p>
        Weichen sind je Stellwerk ab 1 nummeriert; außerhalb der Hebelbank steht
        das Stellwerkskürzel dabei. Blaue Hebel stellen Weichen: Grundstellung +
        führt in den geraden Strang, umgelegt − in den Abzweig. Der Griff steht
        bei + rechts oben, bei − links unten. Ein Klick legt den Hebel um. Rote
        Hebel bedienen Signale. Hauptsignale tragen Buchstaben, Sperrsignale
        „Hs“ mit Gleisnummer oder Ortskürzel. Außerhalb der Hebelbank steht bei
        „Hs“ das Stellwerkskürzel dabei. Vorsignale heißen „Vors“ mit dem
        Hauptsignalbuchstaben. Ein Hebel ist verriegelt, solange eine
        Fahrstraße, ein Flankenschutz oder Fahrzeuge im Weichenbereich die
        Weiche beanspruchen; der Tooltip nennt den Grund. Rechtsklick oder
        Alt+Enter am Hebel öffnet den Inspektor.
      </p>
      <p>
        Haupt- und Gleissperrsignal einer Signalstelle sind voneinander
        abhängig: Das Hauptsignal lässt sich erst nach dem Gleissperrsignal
        ziehen, und das Gleissperrsignal bleibt verschlossen, solange das
        Hauptsignal Fahrt zeigt. Der Tooltip nennt die Verriegelung.
      </p>
    </Section>
  );
}

export function SignalSection() {
  return (
    <Section title="Signalbilder">
      <MainSignalFigures />
      <p>
        Formhauptsignale gelten für Zugfahrten. Hp 2 mit zweitem Flügel zeigt
        eine Fahrt in den Abzweig. Rangierfahrten lassen Hauptsignale auf Halt.
      </p>
      <DistantAndGroundFigures />
      <p>
        Vorsignale kündigen das Hauptsignal an und folgen ihm selbsttätig.
        Gleissperrsignale regeln Rangierfahrten; eigenständige Gleissperrsignale
        wie SpI gelten auch für Züge. An F/SpO führt F Zugfahrten und SpO
        Rangierfahrten. Gleissperrsignale vor einem Hauptsignal und an den
        Gruppenausfahrten stehen am Mast, alle übrigen als Zwerg am Boden.
      </p>
    </Section>
  );
}

export function MarkerSection() {
  return (
    <Section title="Gleismarker">
      <MarkerFigures />
      <p>
        Halttafeln stehen an beiden Bahnsteiggleisen je Fahrtrichtung; dort
        halten Zugfahrstraßen und die T11. Rangierhalttafeln begrenzen
        Rangierfahrten: Ra-W steht im Westen vor dem Einfahrsignal A, Ra-O im
        Osten schon vor der Weiche zum Sägewerk. Rangierfahrten über SpI in
        Sägewerk und Schotterwerk gehen ohne Freigabe; längere Verbände ziehst
        du sonst über West aus. Die automatische Übergabe holt sich die Freigabe
        selbst. Zwischen SpW und Ra-W sowie zwischen SpO und Ra-O liegt je ein
        Ausziehgleis, blau als Betriebsbereich markiert. Ein Klick darauf als
        Rangierfahrt zieht den ganzen Verband knapp hinter das Rangiersignal.
        Passt er nicht vor die Tafel, hält die Lok davor und bittet per Funk um
        Freigabe; nach der Freigabe fährt sie weiter. Darüber hinaus rangiert
        ein Verband nur mit FDL-Freigabe: In der Hebelleiste unter „Rangierhalt“
        gibst du sie für genau diesen Verband frei. Sie gilt für eine Fahrt über
        die Tafel und verfällt beim Richtungswechsel; Streckenblock, Belegung
        und Fahrstraßen gelten weiter. Der Prellbock mit Haltscheibe beendet
        jedes Stumpfgleis. Das rot-weiße Grenzzeichen steht zwischen
        zusammenlaufenden Gleisen. Es markiert, bis wohin Fahrzeuge stehen
        dürfen, ohne das Nachbargleis zu behindern. Beim Abstellen muss der
        gesamte Fahrzeugverband hinter dem Grenzzeichen bleiben; auch Puffer und
        das letzte Wagenende dürfen nicht darüber hinausragen.
      </p>
    </Section>
  );
}
