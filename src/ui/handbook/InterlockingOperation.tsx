import { Section } from './Figure';
import { LampFigures, RouteSwitchFigures } from './PanelFigures';

export function RouteSection() {
  return (
    <Section title="Fahrstraßenschalter">
      <p>
        Rechts in der Hebelleiste stehen alle Fahrstraßen des Stellwerks, von
        West nach Ost geordnet. Erkannt wird die Fahrstraße aus der aktuellen
        Weichenlage; die Beschriftung zeigt die Signalstelle und das Ziel.
      </p>
      <p>
        Je Fahrweg gibt es einen Schalter, etwa A – Gl2. Nur das
        Gleissperrsignal ziehen ergibt eine Rangierfahrt, danach zusätzlich das
        Hauptsignal eine Zugfahrt. Bw, Anschlüsse und Ra 10 haben eigene
        Rangierschalter. Führen zwei Fahrwege zum selben Gleis, trägt der über
        die EKW den Zusatz „über EKW“.
      </p>
      <RouteSwitchFigures />
    </Section>
  );
}

export function OccupancySection() {
  return (
    <Section title="Freimeldung, Blöcke und Streckenblock">
      <LampFigures />
      <p>
        Blöcke enden an Hauptsignalen und an den Grenzzeichen der Weichen. Die
        Lampen in der Kopfleiste zeigen jeden Block des Stellwerks; der Tooltip
        nennt Fahrzeuge oder Fahrstraßen. Zugfahrten brauchen freie Blöcke,
        Rangierfahrten dürfen bis an Wagen heranfahren.
      </p>
      <p>
        Das Streckenblockfeld in Fw und Ai zeigt Richtung (⇠ Einfahrt, ⇢
        Ausfahrt), Zustand und Zug. ⇄ fragt die Erlaubnis beim Nachbarbahnhof
        an. Nach einer Ausfahrt bleibt die Strecke bis zum Rückblock (3
        Betriebsminuten) gesperrt. Sobald der Rückblock erfolgt, meldet sich der
        Nachbar-Fdl im Funk mit der wieder freien Strecke. Das ist keine
        Fahrterlaubnis; Erlaubnisrichtung, Fahrstraße und Signale bleiben
        maßgebend.
      </p>
      <p>
        Die Blockstelle Bk teilt die Strecke nach Lindenau. Im Selbstblock
        stellen sich Bk1 und Bk2 nach Freimeldung selbst und fallen hinter der
        Zugspitze auf Halt; im Blockstellenfeld lässt sich auf Bedienung von
        Hand umschalten.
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
        abweisend liegen. Beispiel: A → Gl4 hält Sp2w und Sp3w auf Halt. Solche
        Signale zeigen am Hebel FLANKE und lassen sich nicht auf Fahrt stellen,
        bis die geschützte Weiche geräumt ist.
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
        Kuppelpunkt und überfahren keine Rangierhalttafel. Die Betriebsart
        wählst du an der Lok, solange keine Fahrt festgelegt ist.
      </p>
      <p>
        Manuell bleibt eine befahrene Fahrstraße gesperrt (BEFAHREN), bis du sie
        zurücklegst. Automatisch löst sie sich hinter dem letzten Wagen auf.
      </p>
    </Section>
  );
}
