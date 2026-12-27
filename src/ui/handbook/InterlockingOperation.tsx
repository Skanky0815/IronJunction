import { Section } from './Figure';
import { LampFigures, RouteSwitchFigures } from './PanelFigures';

export function RouteSection() {
  return (
    <Section title="Fahrstraßenschalter">
      <p>
        Rechts neben den Hebeln findest du die Fahrstraßenschalter nach Gleis
        geordnet. Das Schild am Knebel zeigt Startsignal und Ziel. Die
        Weichenlage bestimmt, welche Fahrstraße du sperren kannst. Am Sägewerk
        endet die Fahrstraße vor der Handweiche. Liegt sie richtig, fährt die
        Lok zum gewählten Ziel weiter. Beim Rangieren im Handbetrieb wartet die
        Lok vor der ersten falsch liegenden Weiche. Stelle sie am Hebel oder bei
        Handweichen vor Ort. Das Ziel bleibt vorgemerkt.
      </p>
      <p>
        Passende Gegenfahrstraßen teilen einen Knebel: oben Hinweg, unten
        Rückweg. Ein Klick in die Mitte löst die Sperre; erst danach kann die
        Gegenrichtung eingelegt werden. Fehlt ein Gegenweg, bleibt seine
        Stellung unbenutzbar. Bei gekoppelten Signalen ergibt das
        Gleissperrsignal allein eine Rangierfahrt, danach zusätzlich das
        Hauptsignal eine Zugfahrt. Zeigt der Knebel „Ra 10“, gilt die Sperre nur
        für die Rangierfahrt bis zur Rangierhalttafel.
      </p>
      <RouteSwitchFigures />
    </Section>
  );
}

export function OccupancySection() {
  return (
    <Section title="Freimeldung und Blöcke">
      <LampFigures />
      <p>
        Blöcke enden an Hauptsignalen und an den Grenzzeichen der Weichen. Die
        Lampen in der Kopfleiste zeigen jeden Block des Stellwerks; der Tooltip
        nennt Fahrzeuge oder Fahrstraßen. Zugfahrten brauchen freie Blöcke,
        Rangierfahrten dürfen bis an Wagen heranfahren.
      </p>
      <p>
        Eine Blockstelle teilt die Strecke in Abschnitte. Im Selbstblock zeigen
        die Blocksignale nach Freimeldung selbsttätig Fahrt und fallen hinter
        der Zugspitze auf Halt. Im Blockstellenfeld kannst du auf Handbedienung
        umschalten.
      </p>
    </Section>
  );
}

export function FlankSection() {
  return (
    <Section title="Flankenschutz und Zustimmung">
      <p>
        Jede Fahrstraße schützt die Weichen, die sie befährt: Zur Weiche
        zeigende Gleissperrsignale müssen Halt zeigen, Schutzweichen müssen
        abweisend liegen. Geschützte Signale zeigen am Hebel FLANKE und lassen
        sich nicht auf Fahrt stellen, bis die geschützte Weiche geräumt ist.
      </p>
      <p>
        Gehört ein Schutzelement einem anderen Stellwerk, steht „Zustimmung …“
        im Tooltip: Das Nachbarstellwerk kann es dann nicht widersprüchlich
        freigeben.
      </p>
    </Section>
  );
}

export function MovementSection() {
  return (
    <Section title="Zugfahrt, Rangierfahrt, manuell und automatisch">
      <p>
        Zugfahrten folgen Hauptsignalen und brauchen freie Blöcke.
        Rangierfahrten folgen Gleissperrsignalen, halten selbsttätig am
        Kuppelpunkt und ohne Freigabe vor der Rangierhalttafel. Die Betriebsart
        wählst du an der Lok, solange keine Fahrt festgelegt ist.
      </p>
      <p>
        Manuell bleibt eine befahrene Fahrstraße gesperrt (BEFAHREN), bis du sie
        zurücklegst. Automatisch löst sie sich hinter dem letzten Wagen auf.
      </p>
    </Section>
  );
}
