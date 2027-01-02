import { Section } from './Figure';

function CameraTurning() {
  return (
    <li>
      Mit gedrückter rechter Maustaste drehst du die Ansicht (seitwärts ziehen)
      und neigst sie (auf- und abwärts ziehen). Gehaltenes Q und E drehen
      flüssig, die Pfeile unten rechts sowie , und . in 45°-Schritten, Bild ↑
      und Bild ↓ neigen. Signale und Tafeln stehen wie an der Strecke: Ihre
      Vorderseite siehst du aus Richtung des anfahrenden Zugs.
    </li>
  );
}

function HeaderItem() {
  return (
    <li>
      In Falkenried und Westhafen öffnest du über die Kopfzeile <b>Fahrplan</b>,
      <b> Aufträge</b>, <b>Strecke</b>, <b>Betriebe</b> und <b>Kasse</b>. In
      Kleinwalde findest du Fahrplan und Betriebe, im Regionalbetrieb auch
      Aufträge und Strecke. Im Tutorial bringt dich „Vorsignal Va“ direkt zum
      einfahrenden Zug. Klicke ein Fahrzeug an, um den Inspektor zu öffnen. Im
      Gleisinspektor führt „Lokomotive auswählen“ zur T 3 in Falkenried, zur
      Zuglok in Kleinwalde und zur T 16.1 in Westhafen. Mit N wechselst du zur
      nächsten Lok. Rechts folgen Uhr und Tempo, Noträumung, Meldungen, Handbuch
      und Menü. Den Fahrzeugkatalog findest du im Menü. Wie du Wagen zuweist und
      belädst, erklärt „Wirtschaft“.
    </li>
  );
}

function WesthafenOperations() {
  return (
    <p>
      In Westhafen rückt um 08:00 Uhr die T 12 aus Stand 5 aus, um 08:28 Uhr die
      T 11 von A2. Gib die Fahrten ab Hs Bw über G3 zum Ostabzweig frei. Dort
      wechseln die Loks die Richtung und fahren über P4 zu den Wagen. Die T 12
      holt sieben Wagen aus R3 für P 805, die T 11 fünf aus R2 für P 803. Halte
      P4 und U1 zum Umsetzen frei. Die Züge fahren um 08:28 und 08:56 Uhr von P4
      ab. Nach der letzten Ankunft schiebt jede Lok ihre Wagen zurück und fährt
      allein ins Bw. Die übrigen P-Züge und die D-Züge halten an P1 oder P2.
      S-Züge halten nur in Großstadt. Unter „Fahrplan“ findest du die Zugläufe
      im Netz, die Umläufe und den Lokbedarf der Bahnbetriebswerke. Zum
      Rangieren stehen zwei T 16.1 bereit. Die 8158 wartet auf dem Ausziehgleis
      im Hafen, die 8159 am Ostende von G1. Am Westende von G1 stehen zwei
      offene Wagen. Am roten Fischschuppen auf K1 steht der Kühlwagen. Die
      Handweichen am Kai und im Bw stellst du bei eigenen Rangierfahrten selbst.
      Ausfahrende Züge halten vor den Abzweigen noch einmal an D1 bis D5,
      einfahrende vor den Bahnsteiggleisen an E, J, K oder L. Stelle dort die
      zweite Fahrstraße. Für die Ausfahrt auf die Strecke brauchst du dann auch
      die Erlaubnis des Nachbarn. Aus U1 fährt die Lok ohne Signal bis Hs P3
      oder Hs P4.
    </p>
  );
}
export function MapSection() {
  return (
    <Section title="Karte und Kopfzeile" open>
      <p>
        Wähle eine Lok, klicke im Inspektor auf „Fahrziel setzen“ und dann auf
        das Zielgleis. Mit ▶ oben rechts startest du die Betriebszeit. Wartet
        die Lok, zeigt der Inspektor den Grund.
      </p>
      <WesthafenOperations />
      <ul>
        <li>
          Mit der Maus verschiebst du die Karte, mit Mausrad oder I/O zoomst du.
          Das Fadenkreuz setzt die Ansicht zurück. Unten springst du zum
          Bahnhof, zum Bw, zu Betrieben und Stellwerken. Ein Klick auf Stellwerk
          oder Blockstelle öffnet die Hebelbank. Die Tasten änderst du je
          Bahnhof unter „Optionen → Tastatur“.
        </li>
        <CameraTurning />
        <li>
          Auswählen bewegt die Kamera nicht. Das Kamerasymbol vor dem
          Fahrzeugnamen im Inspektor schaltet die Verfolgung ein oder aus;
          Ziehen der Karte beendet das. Die Markierung des Fahrziels kannst du
          in den Optionen abschalten.
        </li>
        <ShiftItem />
        <HeaderItem />
      </ul>
    </Section>
  );
}

function ShiftItem() {
  return (
    <li>
      Mit gedrückter <b>Shift</b>-Taste erscheinen Gleis-, Orts-, Signal-,
      Weichen- und Stellwerksnamen sowie Zug- und Fahrzeugnummern, auch bei
      gedrehter Kamera aufrecht. Am Güterwagen steht zusätzlich der nächste
      Zustellort aus seinem Auftrag oder „Bereit zur Übergabe“, sobald die
      Ladearbeit abgeschlossen ist. Ohne Auftrag bleibt nur die Nummer. Dazu
      kommen je nach Bahnhof die Gleise im Bw, die markierten Ladestellen sowie
      Ladezonen und Gleisbereiche für Betrieb und Wartung, auch wenn sie sonst
      ausgeblendet sind.
    </li>
  );
}

function FormatItem() {
  return (
    <li>
      Geladen wird nur das aktuelle Spielstandformat; ältere Stände werden mit
      Hinweis abgewiesen.
    </li>
  );
}

function MenuOptionsItem() {
  return (
    <li>
      Im <b>Menü</b> beginnst du ein neues Spiel. In Falkenried, Kleinwalde und
      Westhafen bedienst du das Stellwerk zu Beginn von Hand. Unter{' '}
      <b>Optionen → Stellwerk</b> kannst du die Automatik ein- oder ausschalten,
      sobald alle Fahrstraßen aufgelöst sind. „Speichern“ sichert die Partie
      samt Kartenansicht lokal im Browser. Im Tutorial kannst du weder speichern
      noch laden. In den Optionen schaltest du Ladezonen, Betrieb und Wartung,
      Blockabschnitte, Gleisnamen oder Auswahlrahmen um. Mit „Gleisnamen“
      findest du auch Umfahr- und Abstellgleise am jeweiligen Bahnhof. Unter
      „Ansicht → Oberfläche“ wählst du den dunklen Modus und die FPS-Anzeige.
      Mit F3 siehst du auf der Karte und im Führerstand die Bildrate und wie
      viele Dreiecke etwa auf Bauten, Vegetation und Schatten entfallen. „Ruhe“
      erscheint, wenn das Bild unverändert bleibt und seltener neu gezeichnet
      wird. Die Meterangaben zeigen die sichtbaren Modellgruppen je Entfernung.
      Ruckelt die Karte, stelle unter „Ansicht“ die Bäume auf „3D nah“ oder
      „Flach“ oder schalte Schatten oder Dampf und Rauch aus. „Schatten“
      schaltet nur die Sonnenschatten um. Lampenlicht und Dunst bleiben
      erhalten. Dort lassen sich auch alle Tasten umbelegen.
    </li>
  );
}

export function SaveSection() {
  return (
    <Section title="Zeit, Optionen und Spielstände">
      <ul>
        <li>
          Pause und Tempo 1×–8× stehen oben rechts; + und − schalten das Tempo
          eine Stufe weiter. Ein neues Spiel startet pausiert. Solange pausiert
          ist, zeigt ein Hinweis auf der Karte, wie es weitergeht. Wechselst du
          den Tab, hält das Spiel ebenfalls an und läuft erst nach ▶ weiter. Das
          Menü (Zahnrad oben rechts) hält das Spiel an; Esc oder „Fortsetzen“
          schließen es, und das Spiel läuft weiter, wenn es vorher lief. Alle
          Abläufe rechnen in Betriebszeit, in der Pause steht alles still.
        </li>
        <MenuOptionsItem />
        <FormatItem />
      </ul>
    </Section>
  );
}
