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

function WesthafenPassenger() {
  return (
    <p>
      In Westhafen stellst du die P-Züge auch bei automatischem Stellwerk selbst
      bereit. Hole mit der T 12 aus Stand 5 die sieben Wagen auf R3 für P 805
      (08:28 Uhr), mit der T 11 von A2 die fünf Wagen auf R2 für P 803 (08:56
      Uhr). Fahre ab Hs Bw über G3 zum Ostabzweig und von dort über P4 zu den
      Wagen. Ziehe den ganzen Wagenzug auf P4 und setze die Lok über U1 ans
      Ostende um. Löse die Fahrstraße auf und wähle an der Zuglok „Bereit für
      den Dienst“. Dann beginnt der Einstieg. Die Abfahrt wartet auf Fahrplan
      und Ausfahrt. Nach dem Ausstieg setzt du bei der Wende erneut um und
      meldest den Zug wieder bereit. Nach der letzten Ankunft stellst du die
      Wagen auf ihrem Ausgangsgleis und die Lok im Bw ab. Wähle an der Lok
      „Dienst beenden“. Die übrigen P-Züge und die D-Züge halten an P1 oder P2.
      S-Züge halten nur in Großstadt. Unter „Fahrplan“ findest du die Zugläufe
      im Netz, die Umläufe und den Lokbedarf der Bahnbetriebswerke.
    </p>
  );
}

function WesthafenOperations() {
  return (
    <>
      <WesthafenPassenger />
      <p>
        Zum Rangieren stehen zwei T 16.1 bereit. Die 8158 wartet auf dem
        Ausziehgleis im Hafen, die 8159 am Ostende von G1. Am Westende von G1
        stehen zwei offene Wagen. Am Fischschuppen K1 kommen von 6 bis 18 Uhr
        stündlich 7,5 t Seefisch an. Zum Regionalstart um 8 Uhr liegen zu den 15
        t Anfangsbestand bereits 15 t vom Morgen bereit. Auf K1 stehen sechs Nm
        für je 15 t. Verlade bis 20 Uhr. Schaffe vor 16 Uhr Platz für die
        letzten beiden Anlandungen, sonst stoppt der Nachschub am vollen
        90-t-Lager. Fisch für Westhafen bringst du an G4. Weitere Ladungen gehen
        per Übergabe an die Abnehmer. In Großstadt kann der Handel Fisch über
        die Lagergrenze hinaus weiterverkaufen. Die Handweichen am Kai und im Bw
        stellst du bei eigenen Rangierfahrten selbst. Ausfahrende Züge halten
        vor den Abzweigen noch einmal an D1 bis D5, einfahrende vor den
        Bahnsteiggleisen an E, J, K oder L. Stelle dort die zweite Fahrstraße.
        Für die Ausfahrt auf die Strecke brauchst du dann auch die Erlaubnis des
        Nachbarn. Aus U1 fährt die Lok ohne Signal bis Hs P3 oder Hs P4.
      </p>
    </>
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
