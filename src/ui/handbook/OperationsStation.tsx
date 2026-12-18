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
      Kleinwalde stehen Fahrplan und Betriebe zur Verfügung. Die Sprungziele auf
      der Karte führen dich direkt zum gewünschten Ort. Klicke ein Fahrzeug an,
      um den Inspektor zu öffnen. Mit N wechselst du zur nächsten Lok. Rechts
      folgen Uhr und Tempo, Noträumung, Funk, Handbuch und Menü. Den
      Fahrzeugkatalog findest du im Menü. Wie du Wagen zuweist und belädst,
      erklärt „Wirtschaft“.
    </li>
  );
}

function WesthafenOperations() {
  return (
    <p>
      In Westhafen enden die P-Züge an P3. Lass das mittlere Gleis U1 und die
      beiden Enden von P3 für den automatischen Lokumlauf frei. Der Fahrplan
      zeigt die neue Zugnummer für die Rückfahrt. D- und S-Züge halten auf P1
      oder P2 jeweils drei Minuten. Die T 16.1 steht auf dem Ausziehgleis im
      Hafen. Auf G1 warten zwei offene Kohlewagen. Am roten Fischschuppen auf K1
      steht der Kühlwagen. Die Handweichen am Kai stellst du auch bei
      automatischem Stellwerk selbst.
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
          Karte ziehen, mit Mausrad oder I/O zoomen; das Fadenkreuz unten rechts
          setzt die Ansicht zurück. Die Sprungziele unten hängen vom Bahnhof ab.
          Ein Klick auf ein Stellwerk öffnet auch die Hebelbank. Die Tasten
          belegst du unter „Optionen → Tastatur“ um.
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
      Im <b>Menü</b> beginnst du ein neues Spiel. Im Tutorial und in der freien
      Übung kannst du weder speichern noch laden. Ist „Speichern“ verfügbar,
      sichert der Browser die Partie samt Kartenansicht lokal. Unter{' '}
      <b>Optionen</b> wechselst du zwischen manuellem und automatischem
      Stellwerk und schaltest Anzeigen wie Ladezonen, Betrieb und Wartung,
      Blockabschnitte, Gleisnamen oder Auswahlrahmen um. Unter „Ansicht →
      Oberfläche“ schaltest du einen dunklen Modus und eine FPS-Anzeige ein;
      beides gilt für diesen Browser. Ruckelt die Karte, stelle unter „Ansicht“
      die Bäume auf „3D nah“ oder „Flach“ oder schalte Schatten oder Dampf und
      Rauch aus. „Schatten“ schaltet nur die Sonnenschatten um. Lampenlicht und
      Dunst bleiben erhalten. Dort lassen sich auch alle Tasten umbelegen.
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
