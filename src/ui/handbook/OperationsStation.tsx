import { Section } from './Figure';

export function StationSection() {
  return (
    <Section title="Bahnhof Falkenried" open>
      <ul>
        <li>
          <b>Gleis 1</b> ist das südliche Bahnsteiggleis. <b>Gleis 2</b> ist die
          gerade Durchfahrt. Die Automatik führt Personenzüge nach Lindenau auf
          Gleis 1, nach Westhafen auf Gleis 2, ist es frei. <b>Gleis 3–5</b>{' '}
          (Übergabe I–III) liegen daneben und sind an beiden Enden über
          Gleisharfen angebunden.
        </li>
        <li>
          Den <b>Güterschuppen</b> erreichst du nur von Osten als Rangierfahrt
          über Weiche 3 an Gleis 5. Hs G sichert die Ausfahrt.
        </li>
        <IndustryItem />
        <DepotItem />
        <LineItem />
      </ul>
    </Section>
  );
}

function IndustryItem() {
  return (
    <li>
      In Fo sicherst du den Weg zum Betrieb direkt ab dem Gleissperrsignal
      deines Bahnhofsgleises. Stehst du schon im Ausziehgleis, löse nach dem
      Halt die bisherige Fahrstraße auf, stelle die Weichen und gib einen neuen
      Rangierauftrag. Weiche 13 führt zum Sägewerk. Zum Schotterwerk stellst du
      13 gerade und 18 auf Abzweig. Im Handbetrieb hält die Lok vor der
      Handweiche. Die Wagen bleiben angekuppelt. Stelle die Weiche und setze den
      pausierten Fahrschritt fort oder wähle das Fahrziel erneut. Am Sägewerk
      führt W19 geradeaus zum Rundholz am Holzplatz und rechts zum Schnittholz
      an Halle und Schuppen. Am Schotterwerk trennt W11 das 190 m lange
      Verladegleis vom südlichen Abstellgleis. Beladen wird nur unter der
      Schütte.
    </li>
  );
}

function DepotItem() {
  return (
    <li>
      Aus Gleis 1 und 2 kommst du über W12 und den Bogen der einfachen
      Kreuzungsweiche (EKW, W15/W17) ohne Richtungswechsel ins Bw. Aus Gleis 3
      fährst du über W16 gerade über die Kreuzung ins Bw. Die Dreiwegweiche
      W10/W14 verteilt auf zwei Schuppengleise und die südliche Zufahrt.
      Geradeaus über W21 erreichst du auf Bw-Gleis 4 zuerst die Schlackengrube
      und dann den Rauchkammerplatz am Wasserturm. Rechts zweigt die
      Kohleanlieferung ab. An W20 zweigt das nördliche Abstellgleis ab. Sein
      Prellbock steht 10 Meter vor dem Schuppenanbau. Auf dem Weg zum
      Lokschuppen kommst du an Sandturm, Wasserkran und Bekohlung vorbei. Das
      Dach wird ausgeblendet, solange deine gewählte Lok im Schuppen steht.
    </li>
  );
}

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
      In der Kopfzeile öffnen <b>Fahrplan</b>, <b>Aufträge</b>, <b>Strecke</b>,{' '}
      <b>Betriebe</b> und <b>Kasse</b> Dialoge. Fahrzeuge wählst du auf der
      Karte oder mit der Taste N. Rechts folgen Uhr und Tempo, Noträumung, Funk,
      Handbuch und Menü. Den Fahrzeugkatalog findest du im Menü.
    </li>
  );
}

export function MapSection() {
  return (
    <Section title="Karte und Kopfzeile">
      <ul>
        <li>
          Karte ziehen, mit Mausrad oder I/O zoomen; das Fadenkreuz unten rechts
          zeigt wieder die ganze Anlage. Die Leiste unten springt zu Bahnhof,
          Stellwerken, Bw (Taste 4), Blockstellen und Betrieben, auch mit den
          Ziffern 1 bis 9; Stellwerksziele öffnen zugleich die Hebelbank. Die
          Tasten belegst du unter Optionen → Tastatur um.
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
      kommen die Gleise im Bw, die markierten Ladestellen sowie Ladezonen und
      Gleisbereiche für Betrieb und Wartung, auch wenn sie sonst ausgeblendet
      sind.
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
      Im <b>Menü</b> beginnst du ein neues Spiel, speicherst und lädst den
      Spielstand im Browser mit der aktuellen Kartenansicht. Vor Neustart oder
      Laden warnt es bei ungespeicherten Änderungen. Unter <b>Optionen</b>{' '}
      wechselst du zwischen manuellem und automatischem Stellwerk und schaltest
      Anzeigen wie Ladezonen, Betrieb und Wartung, Blockabschnitte, Gleisnamen
      oder Auswahlrahmen um. Unter „Ansicht → Oberfläche“ schaltest du einen
      dunklen Modus und eine FPS-Anzeige ein; beides gilt für diesen Browser.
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

function LineItem() {
  return (
    <li>
      Die Strecken nach <b>Westhafen</b> und <b>Lindenau</b> haben Streckenblock
      und je eine Blockstelle. Züge erscheinen und verschwinden außerhalb des
      sichtbaren Bereichs. Die Straßenschranken schließen bei reserviertem Block
      und öffnen erst, wenn er wieder frei ist. Auch bei geschlossener Schranke
      gelten für deine Zugfahrt die Eisenbahnsignale.
    </li>
  );
}
