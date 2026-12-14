import { Section } from './Figure';
import { LampFigures, RouteSwitchFigures } from './PanelFigures';

export function RouteSection() {
  return (
    <Section title="Fahrstraßenschalter">
      <p>
        Rechts neben den Hebeln findest du die Fahrstraßenschalter nach Gleis
        geordnet. In Fo liegen die Wege zur Strecke, zum Sägewerk und zum
        Schotterwerk von oben nach unten in einer Spalte. Das Schild am Knebel
        zeigt Startsignal und Ziel. Die Weichenlage bestimmt, welche Fahrstraße
        du sperren kannst.
      </p>
      <p>
        Passende Gegenfahrstraßen teilen einen Knebel: oben Hinweg, unten
        Rückweg. Ein Klick in die Mitte löst die Sperre; erst danach kann die
        Gegenrichtung eingelegt werden. Fehlt ein Gegenweg, bleibt seine
        Stellung unbenutzbar. Nur das Gleissperrsignal ziehen ergibt eine
        Rangierfahrt, danach zusätzlich das Hauptsignal eine Zugfahrt. Zeigt der
        Knebel „Ra 10“, gilt die Sperre nur für die Rangierfahrt bis zur
        Rangierhalttafel. Bw und Anschlüsse haben eigene Rangierschalter. Der
        Zusatz „über EKW“ kennzeichnet den Bogen zwischen Gleis 1 oder 2 und dem
        Bw.
      </p>
      <RouteSwitchFigures />
    </Section>
  );
}

function LineBlockText() {
  return (
    <>
      <p>
        Der Blockapparat rechts neben den Fahrstraßenschaltern zeigt Anfangsfeld
        (Ausfahrt), Endfeld (Einfahrt) und Erlaubnisfeld. Die ersten beiden
        zeigen Weiß für frei, Rot für vorgemerkt oder belegt. Im Erlaubnisfeld
        bedeutet Weiß: Ausfahrterlaubnis hier; Rot: beim Nachbarn. Die seitliche
        Kurbel fragt den Erlaubniswechsel an. Vor- und Rückblocken erfolgen
        automatisch. Der Abschnitt neben dem Rangierhalt nennt Abschnitt und
        Ankunftszeit. Die Strecke nach Westhafen hat zwei, die nach Lindenau
        drei Abschnitte: Folgezüge derselben Richtung fahren mit einem Abschnitt
        Abstand, ein Gegenzug erst, wenn kein Zug mehr auf der Strecke ist. Ist
        der Abschnitt hinter Falkenried noch belegt, bleiben Ausfahrsignal bzw.
        Bk2 auf Halt. Ist die ganze Strecke frei, meldet sich der Nachbar-Fdl im
        Funk; das ist keine Fahrterlaubnis.
      </p>
      <p>
        Die Blockstelle Bk teilt die Strecke nach Lindenau. Im Selbstblock
        stellen sich Bk1 und Bk2 nach Freimeldung selbst und fallen hinter der
        Zugspitze auf Halt; im Blockstellenfeld lässt sich auf Bedienung von
        Hand umschalten.
      </p>
    </>
  );
}

function ConsentText() {
  return (
    <p>
      Im manuellen Stellwerk bietet der Nachbar jeden fälligen Zug per Funk an,
      auch deine eigene Rückfahrt und die Übergabelok. <b>Zum Stellwerk</b>
      öffnet das zuständige Stellwerk. Erst mit <b>Zustimmen</b> im Streckenfeld
      nimmst du den Zug an. Unter den angenommenen Zügen gilt die Zugfolge. Das
      Streckenfeld zeigt den Wartegrund. Der Zug fährt dort erst ab, wenn
      zusätzlich der Streckenblock auf Einfahrt (⇠) steht und der erste
      Abschnitt frei ist; die Richtung stellst du selbst am Blockapparat, die
      Anfrage kehrt sie nicht um. Die Zustimmung ist keine Einfahrt in
      Falkenried: Signale und Fahrstraßen stellst du weiterhin selbst. Melde für
      die Ausfahrt jeden Zug einzeln mit <b>Anfragen</b> beim Zielbahnhof an,
      auch Durchfahrer. Ist dort kein Gleis frei, bleibt die Anfrage offen. Nach
      der Zusage brauchst du die Blockrichtung Ausfahrt (⇢), einen freien ersten
      Abschnitt, die Fahrstraße und das Ausfahrsignal auf Fahrt. Im
      automatischen Stellwerk übernimmt das der Fahrdienstleiter.
    </p>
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
      <LineBlockText />
      <ConsentText />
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
