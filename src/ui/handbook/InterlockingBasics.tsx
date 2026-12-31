import { useState } from 'react';
import { stationDefinition } from '../../simulation/world-stations';
import { initialSwitchPositions } from '../../shared/switch-labels';
import { StaticPlan } from '../interlocking/plan/TrackPlan';
import { Section } from './Figure';
import { LeverFigures, TurnoutFigures } from './LeverFigures';
import { DistantAndGroundFigures, MainSignalFigures } from './SignalFigures';
import { MarkerFigures } from './MarkerFigures';
import { SwitchEquipmentFigures } from './SwitchEquipmentFigures';

function PlanHelp() {
  const [network] = useState(() => stationDefinition('lindenau').network());
  return (
    <>
      <p>
        Mit M oder dem Kartensymbol blendest du den Gleisplan ein und aus. Die
        Zahlen entsprechen den Weichenhebeln. + zeigt den Weg in Grundstellung,
        − den Weg bei umgelegtem Hebel. Die Pfeile geben die Fahrtrichtung der
        Signale an. Eine unterbrochene Linie ist ein Gleis, das unter dem
        anderen hindurchführt. Belegung und aktuelle Stellungen bleiben im Plan
        unsichtbar.
      </p>
      <figure className="hb-figure">
        <StaticPlan
          network={network}
          box={network.interlockings[0]}
          switchDefaults={initialSwitchPositions(network)}
        />
        <figcaption>
          Von Rosenburg führt Weiche 1 mit + auf Gleis 1 und mit − auf Gleis 2.
        </figcaption>
      </figure>
    </>
  );
}

export function OverviewSection() {
  return (
    <Section title="Ablauf auf einen Blick" open>
      <PlanHelp />
      <OperatingSteps />
      <p>
        Im Automatikbetrieb übernimmt das Stellwerk diese Schritte. Handweichen
        stellst du selbst.
      </p>
    </Section>
  );
}

function OperatingSteps() {
  return (
    <ol>
      <li>Prüfe die Freimeldelampen und stelle die Weichen.</li>
      <li>
        Lege den grünen Fahrstraßenknebel um. Bei belegtem Zielgleis bleibt das
        Hauptsignal auch mit gezogenem Hebel auf Halt. Nach Räumung kann es
        selbsttätig Fahrt zeigen. Stelle den Hebel zurück, um die Anforderung
        zurückzunehmen.
      </li>
      <li>
        Ziehe zuerst das Gleissperrsignal, falls vorhanden. Zum Rangieren genügt
        das. Für eine Zugfahrt ziehst du danach das Hauptsignal. Beim
        Doppelhebel ist nur der zur Fahrstraße passende Hebel frei.
      </li>
      <li>Vor Halt wartet die Lok mit vorgemerktem Ziel.</li>
      <li>
        Sobald der letzte Wagen das Signal passiert hat, stelle zuerst das
        Hauptsignal und dann das Gleissperrsignal auf Halt. Löse danach die
        Fahrstraße am Knebel auf. Beachte bei Streckenfahrten auch „Vorblocken
        und Rückblocken“.
      </li>
    </ol>
  );
}

function SlipEquipment() {
  return (
    <>
      <SwitchEquipmentFigures />
      <p>
        Bei einer EKW stellt ein Hebel beide Zungenpaare: + führt geradeaus über
        die Kreuzung, − über den Bogen. Auch an Gleiswechseln und Hosenträgern
        stellt ein Hebel beide Weichen einer Verbindung: + führt geradeaus, −
        hinüber.
      </p>
    </>
  );
}

export function LeverSection() {
  return (
    <Section title="Weichen und Hebel">
      <LeverFigures />
      <TurnoutFigures />
      <SlipEquipment />
      <p>
        Außerhalb der Hebelbank steht bei ferngestellten Weichen das
        Stellwerkskürzel dabei. Blaue Weichenhebel stehen zu Spielbeginn rechts
        oben (+). Ein Klick legt den Hebel nach links unten (−), ein weiterer
        zurück. In Falkenried führen Fw 5 und Fo 2 in Grundstellung geradeaus zu
        Gleis 5 und in Stellung − zu Gleis 4. Rote Hebel bedienen Signale. Im
        Nahzoom liest du die Kennung von Haupt-, Block- und Vorsignalen vorn am
        Mast. Sperrsignale tragen „Hs“ mit Gleisnummer oder Ortskürzel.
        Außerhalb der Hebelbank steht bei „Hs“ das Stellwerkskürzel dabei. Vor
        der Ausfahrt aus einem Anschluss prüfst du das Sperrsignal vor der
        ersten ferngestellten Weiche. Ein Hebel ist verriegelt, solange eine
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
        Beide Hebel eines Doppelhebels bedienen dasselbe Signal. Für Hp 1
        (Fahrt) ziehst du den Hebel ohne Zusatz, etwa <b>N</b>. Für Hp 2
        (Langsamfahrt über einen Abzweig) ziehst du <b>N(2)</b>. Der andere
        Hebel bleibt gesperrt. Lege den gezogenen Hebel nach der Durchfahrt
        zurück. Bei Rangierfahrten bleiben beide in Grundstellung.
      </p>
      <DistantAndGroundFigures />
      <p>
        Vorsignale kündigen das Hauptsignal an und folgen ihm selbsttätig.
        Gleissperrsignale vor einem Hauptsignal und an den Gruppenausfahrten
        stehen am Mast, alle übrigen als Zwerg am Boden. Gehört ein
        Gleissperrsignal zu einem Hauptsignal, trägt es dessen Namen:
        <b>Hs P1</b> steht bei P1, <b>Hs P 3</b> auf Gleis 3 vor dem gemeinsamen
        Signal P. Auf der Hebelbank stehen sie links neben ihrem Hauptsignal.
      </p>
    </Section>
  );
}

export function MarkerSection() {
  return (
    <Section title="Gleismarker">
      <MarkerFigures />
      <p>
        Die H-Tafel zeigt den Haltepunkt für Zugfahrten am Bahnsteig. Ra 10
        begrenzt Rangierfahrten. Wähle den Haltepunkt vor der Tafel. Bei einem
        blau markierten Ausziehgleis mit Rangiersignal zieht ein Klick den
        ganzen Verband hinter das Signal.
      </p>
      <p>
        Passt der Verband nicht vor die Tafel, kann der Lokführer eine Freigabe
        anfordern. Unter „Rangierhalt“ in der Hebelleiste erlaubst du diesem
        Verband eine Fahrt über die Tafel. Beim Richtungswechsel verfällt die
        Freigabe. Streckenblock, Belegung und Fahrstraßen gelten weiterhin.
      </p>
      <p>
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
