import { Section } from './Figure';
import { LeverFigures, TurnoutFigures } from './LeverFigures';
import { DistantAndGroundFigures, MainSignalFigures } from './SignalFigures';
import { MarkerFigures } from './MarkerFigures';
import { SwitchEquipmentFigures } from './SwitchEquipmentFigures';

export function OverviewSection() {
  return (
    <Section title="Ablauf auf einen Blick" open>
      <ol>
        <li>Öffne das Stellwerk und stelle die Weichen.</li>
        <li>
          Lege den grünen Fahrstraßenknebel um. Bei „Gleis 3 belegt“ bleibt das
          Hauptsignal auch mit gezogenem Hebel auf Halt. Nach Räumung kann es
          selbsttätig Fahrt zeigen. Stelle den Hebel zurück, um die Anforderung
          zurückzunehmen.
        </li>
        <li>
          Ziehe zum Rangieren das Gleissperrsignal, für eine Zugfahrt danach das
          Hauptsignal. Bei erlaubter Rangierfahrt darfst du bis zum ersten Wagen
          im belegten Gleis fahren. Das Hauptsignal bleibt auf Halt.
        </li>
        <li>Vor Halt wartet die Lok mit vorgemerktem Ziel.</li>
        <li>Löse nach der Fahrt die Fahrstraße auf.</li>
      </ol>
      <p>Im Automatikbetrieb übernimmt das Stellwerk diese Schritte.</p>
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
        Hebel bedienen Signale. Im Nahzoom liest du die Kennung von Haupt-,
        Block- und Vorsignalen vorn am Mast. Sperrsignale tragen „Hs“ mit
        Gleisnummer oder Ortskürzel. Außerhalb der Hebelbank steht bei „Hs“ das
        Stellwerkskürzel dabei. Vorsignale heißen „Vors“ mit dem
        Hauptsignalbuchstaben. Ein Hebel ist verriegelt, solange eine
        Fahrstraße, ein Flankenschutz oder Fahrzeuge im Weichenbereich die
        Weiche beanspruchen. Der Hinweis am Hebel nennt den Grund. Bei belegtem
        Fahrweg zeigen Signalhebel und Fahrstraßenknebel den Halt an.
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
        Vorsignale kündigen das Hauptsignal an und folgen ihm selbsttätig. Hs O
        gilt nur für Rangierfahrten zurück in den Bahnhof. Einfahrende Züge aus
        Lindenau folgen N. Gleissperrsignale vor einem Hauptsignal und an den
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
        Osten 100 m hinter Weiche 18. Beide Industrieanschlüsse liegen innerhalb
        der Rangiergrenze. Die automatische Übergabe holt sich die Freigabe
        selbst. Zwischen Hs W und Ra-W sowie zwischen Hs O und Ra-O liegt je ein
        Ausziehgleis, blau als Betriebsbereich markiert. Ein Klick darauf als
        Rangierfahrt zieht den ganzen Verband knapp hinter das Rangiersignal.
        Passt er nicht vor die Tafel, bittet die Lok vor dem Anfahren per Funk
        um Freigabe. Darüber hinaus rangiert ein Verband nur mit FDL-Freigabe:
        In der Hebelleiste unter „Rangierhalt“ gibst du sie für genau diesen
        Verband frei. Sie gilt für eine Fahrt über die Tafel und verfällt beim
        Richtungswechsel; Streckenblock, Belegung und Fahrstraßen gelten weiter.
        Der Prellbock mit Haltscheibe beendet jedes Stumpfgleis. Das rot-weiße
        Grenzzeichen steht zwischen zusammenlaufenden Gleisen. Es markiert, bis
        wohin Fahrzeuge stehen dürfen, ohne das Nachbargleis zu behindern. Beim
        Abstellen muss der gesamte Fahrzeugverband hinter dem Grenzzeichen
        bleiben; auch Puffer und das letzte Wagenende dürfen nicht darüber
        hinausragen.
      </p>
    </Section>
  );
}
