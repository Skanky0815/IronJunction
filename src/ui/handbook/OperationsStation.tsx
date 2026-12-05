import { Section } from './Figure';

export function StationSection() {
  return (
    <Section title="Bahnhof Falkenried" open>
      <ul>
        <li>
          <b>Gleis 1</b> ist das südliche Bahnsteiggleis. <b>Gleis 2</b> ist die
          gerade Durchfahrt; der Bahnsteig liegt zwischen beiden Gleisen.{' '}
          <b>Gleis 3–5</b> (Übergabe I–III) liegen daneben und sind an beiden
          Enden über Gleisharfen angebunden.
        </li>
        <li>
          Sägewerk und Schotterwerk besitzen Ladezonen am Gleisende. Am
          Schotterwerk trennt die örtliche Handweiche W11 das 190 m lange
          Verladegleis vom südlichen Abstellgleis. Beide Gleise enden am
          Prellbock; nur das Verladegleis dient der Beladung.
        </li>
        <DepotItem />
        <li>
          Die Strecken nach <b>Westhafen</b> und <b>Lindenau</b> haben
          Streckenblock und je eine Blockstelle. Züge erscheinen und
          verschwinden außerhalb des sichtbaren Bereichs.
        </li>
      </ul>
    </Section>
  );
}

function DepotItem() {
  return (
    <li>
      Das Bw liegt südlich des Westkopfs. Aus Gleis 3 führt W16 zur einfachen
      Kreuzungsweiche (EKW, W15/W17): geradeaus über das Durchfahrtsgleis ins
      Bw, im Bogen auf die Strecke nach Westen. Wer vom Bahnhof ins Bw will,
      wendet dafür; Fahraufträge planen die Wendepunkte selbst. Die
      Dreiwegweiche W10/W14 verteilt auf zwei Schuppengleise und das Kohlegleis.
      Bekohlung und Wasserkran stehen vor dem Lokschuppen, dessen Dach
      ausgeblendet wird, solange deine gewählte Lok darin steht.
    </li>
  );
}

function CameraTurning() {
  return (
    <li>
      Mit gedrückter rechter Maustaste drehst du die Ansicht (seitwärts ziehen)
      und neigst sie (auf- und abwärts ziehen). Die Pfeile unten rechts sowie ,
      und . drehen in 45°-Schritten, Bild ↑ und Bild ↓ neigen. Signale und
      Tafeln stehen wie an der Strecke: Ihre Vorderseite siehst du aus Richtung
      des anfahrenden Zugs.
    </li>
  );
}

function HeaderItem() {
  return (
    <li>
      In der Kopfzeile öffnen <b>Fahrplan</b>, <b>Aufträge</b>, <b>Betriebe</b>,{' '}
      <b>Kasse</b> und <b>Übergaben</b> Dialoge, <b>Stellwerke</b> die
      Hebelbank. Fahrzeuge wählst du auf der Karte oder mit der Taste N. Rechts
      folgen Uhr und Tempo, Funk, Katalog, Handbuch und Optionen.
    </li>
  );
}

function RadioItem() {
  return (
    <li>
      Lokführer, Fahrdienstleiter der Nachbarbahnhöfe und Betriebe melden sich
      per <b>Funk</b> oben links auf der Karte: Halt vor einem Signal,
      angekündigte Züge, erledigte Rangieraufträge und fertige Ladearbeiten.
      „Zum Zug“ oder „Zur Lok“ springt zum Fahrzeug, „Stellwerk …“ öffnet das
      Stellwerk des genannten Signals. Im Zeitraffer werden Meldungen desselben
      Absenders zusammengefasst. Der Knopf <b>Funk</b> in der Kopfzeile zählt
      ungelesene Meldungen und öffnet das Protokoll mit allen Betriebs- und
      Warnmeldungen, filterbar nach Absender.
    </li>
  );
}

export function MapSection() {
  return (
    <Section title="Karte und Kopfzeile">
      <ul>
        <li>
          Karte ziehen, mit Mausrad oder +/− zoomen; das Fadenkreuz unten rechts
          zeigt wieder die ganze Anlage.
        </li>
        <CameraTurning />
        <li>
          Ein angeklicktes Fahrzeug verfolgt die Kamera. Ziehen der Karte
          beendet das, „Verfolgen“ oben rechts startet es erneut. Die Markierung
          des Fahrziels kannst du in den Optionen abschalten.
        </li>
        <li>
          Mit gedrückter <b>Shift</b>-Taste erscheinen Gleis-, Orts- und
          Stellwerksnamen sowie Zug- und Fahrzeugnummern. Das schließt die
          Gleise im Bw und die Anschlüsse von Sägewerk und Schotterwerk ein.
        </li>
        <HeaderItem />
        <RadioItem />
      </ul>
    </Section>
  );
}

export function SaveSection() {
  return (
    <Section title="Zeit, Optionen und Spielstände">
      <ul>
        <li>
          Pause und Tempo 1×–8× stehen oben rechts. Ein neues Spiel startet
          pausiert. Alle Abläufe rechnen in Betriebszeit, in der Pause steht
          alles still.
        </li>
        <li>
          Unter <b>Optionen</b> speicherst und lädst du den Spielstand im
          Browser, wechselst zwischen manuellem und automatischem Stellwerk und
          schaltest Anzeigen wie Ladezonen, Blockabschnitte, Gleisnamen oder
          Auswahlrahmen um. Dort lassen sich auch alle Tasten umbelegen.
        </li>
        <li>
          Geladen wird nur das aktuelle Spielstandformat; ältere Stände werden
          mit Hinweis abgewiesen.
        </li>
      </ul>
    </Section>
  );
}
