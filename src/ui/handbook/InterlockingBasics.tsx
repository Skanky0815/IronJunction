import { Section } from './Figure';
import { LeverFigures, TurnoutFigures } from './LeverFigures';
import { DistantAndGroundFigures, MainSignalFigures } from './SignalFigures';
import { MarkerFigures } from './MarkerFigures';
import { SwitchEquipmentFigures } from './SwitchEquipmentFigures';

export function OverviewSection() {
  return (
    <Section title="Ablauf auf einen Blick" open>
      <ol>
        <li>Prüfe die Freimeldelampen und stelle die Weichen.</li>
        <li>
          Lege den grünen Fahrstraßenknebel um. Bei belegtem Zielgleis bleibt
          das Hauptsignal auch mit gezogenem Hebel auf Halt. Nach Räumung kann
          es selbsttätig Fahrt zeigen. Stelle den Hebel zurück, um die
          Anforderung zurückzunehmen.
        </li>
        <li>
          Für eine Zugfahrt ziehst du das Hauptsignal. Steht davor ein
          Gleissperrsignal, ziehe dieses zuerst. Zum Rangieren genügt dort das
          Gleissperrsignal. Du darfst bis zum ersten Wagen im Gleis fahren.
        </li>
        <li>Vor Halt wartet die Lok mit vorgemerktem Ziel.</li>
        <li>
          Löse nach der Fahrt die Fahrstraße auf. Beachte bei Fahrten auf die
          Strecke auch „Vorblocken und Rückblocken“.
        </li>
      </ol>
      <p>
        Im Automatikbetrieb übernimmt das Stellwerk diese Schritte. Handweichen
        stellst du selbst.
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
        Außerhalb der Hebelbank steht bei ferngestellten Weichen das
        Stellwerkskürzel dabei. Blaue Weichenhebel stehen zu Spielbeginn rechts
        oben (+). Diese Grundstellung kann auch in den Abzweig führen. Ein Klick
        legt den Hebel nach links unten (−), ein weiterer zurück. Rote Hebel
        bedienen Signale. Im Nahzoom liest du die Kennung von Haupt-, Block- und
        Vorsignalen vorn am Mast. Sperrsignale tragen „Hs“ mit Gleisnummer oder
        Ortskürzel. Außerhalb der Hebelbank steht bei „Hs“ das Stellwerkskürzel
        dabei. Vor der Ausfahrt aus einem Anschluss prüfst du das Sperrsignal
        vor der ersten ferngestellten Weiche. Ein Hebel ist verriegelt, solange
        eine Fahrstraße, ein Flankenschutz oder Fahrzeuge im Weichenbereich die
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
        Vorsignale kündigen das Hauptsignal an und folgen ihm selbsttätig.
        Gleissperrsignale vor einem Hauptsignal und an den Gruppenausfahrten
        stehen am Mast, alle übrigen als Zwerg am Boden.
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
        Passt der Verband nicht vor die Tafel, kann die Lok per Funk eine
        Freigabe anfordern. Unter „Rangierhalt“ in der Hebelleiste erlaubst du
        diesem Verband eine Fahrt über die Tafel. Beim Richtungswechsel verfällt
        die Freigabe. Streckenblock, Belegung und Fahrstraßen gelten weiterhin.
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
