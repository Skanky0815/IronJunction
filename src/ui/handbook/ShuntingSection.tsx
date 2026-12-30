import { ShuntingIconLegend } from './ShuntingIconLegend';
import { IMPACT_KMH } from '../../simulation/cab-impact';
import {
  CAB_FINES,
  SPEED_TOLERANCE_KMH,
} from '../../simulation/cab-violations';
import { mark } from '../ledger/format';
import { Section } from './Figure';

function ShuntingIntro() {
  return (
    <ol>
      <li>
        Öffne an der Lok „Rangierauftrag“. Bei leerem Auftrag ist „Auf der Karte
        wählen“ aktiv. Zeige auf ein Ziel und prüfe vor dem Klick, welchen
        Schritt das Symbol ankündigt.
      </li>
      <li>
        Klicke auf Wagen zum Ankuppeln oder auf einen Gleispunkt zum Fahren.
        Wähle unter „Wagen abstellen“, welche Gruppe du abkuppeln willst. Beim
        Umsetzen muss der letzte Wagen die Weiche räumen, bevor du die Richtung
        wechselst.
      </li>
      <li>
        Ein Rechtsklick beendet die Kartenwahl. Prüfe die Reihenfolge, übernimm
        den Auftrag und starte ihn im Lokinspektor.
      </li>
    </ol>
  );
}

function ShuntingProposal() {
  return (
    <p>
      Bei leerem Plan kannst du die verfügbaren Vorschläge nutzen. „Zustellung
      planen“ sucht Wagen mit passendem Ladeauftrag, auch Leerwagen. „Zug
      bilden“ sammelt abholreife Wagen für dasselbe Ziel auf einem
      Übergabegleis. In Falkenried bleibt die Lok für die Anmeldung am Zug. In
      Westhafen kuppelt die Hafenlok die Dg-Wagen auf G6 ab. Fahre die Lok
      danach aus G6, damit der Dg die Wagen abholen kann. Prüfe den Vorschlag
      und wähle „Auftrag starten“. Bei Hindernissen wartet die Lok und plant für
      dieselben Wagen neu. Liegen Handweichen falsch, nennt der Wartegrund ihre
      Nummern; stelle sie selbst um, dann fährt die Lok weiter. Übernimmst du
      eine bearbeitete Kette, legst du die Schritte selbst fest. Im manuellen
      Stellwerk nennt der Lokführer am Halt das Signal und, wenn eindeutig, das
      Zielgleis. Stelle die Rangierstraße und gib das Signal frei.
    </p>
  );
}

function CabBrakes() {
  return (
    <>
      <p>
        Mit Ö löst du die Zugbremse, mit Ä ziehst du sie an. Ü und + bedienen
        die Lokbremse. Die Zugbremse wirkt auch auf Wagen mit Druckluftbremse.
        Der Regler bleibt beim Bremsen offen, bis du ihn mit D schließt. Bei
        Regler oder Steuerung auf 0 rollst du mit gelösten Bremsen aus.
      </p>
      <p>
        Die Bremsen reagieren verzögert. Sind beide Bremsen gelöst, zeigt die
        Leitung 5 bar und der Bremszylinder 0 bar. Die Lokbremse ändert nur den
        Zylinderdruck der Lok. Bei offenem Regler kann die Lok schon während des
        Lösens anfahren. Bleibt die Lok stehen, schau auf den Hinweis am
        Fahrpult. Er zeigt auch bei gelösten Hebeln den noch wirksamen
        Bremsdruck. Nach Dienstwechsel die Zugbremse lösen und den Regler erneut
        öffnen.
      </p>
    </>
  );
}
function CabDriving() {
  return (
    <>
      <p>
        <b>Selbst fahren.</b> Wähle bei einer eigenen, stehenden Lok in
        Rangierfahrt „Lok übernehmen“, wenn die Schaltfläche verfügbar ist.
        Halte W für Schornstein voraus oder S für Rückwärtsfahrt. Bei T 3, T 11
        und T 16.1 reicht die Steuerung von −75 bis +75. Bei 0 ist die Steuerung
        neutral. Je weiter du sie auslegst, desto stärker zieht die Lok.
      </p>
      <CabBrakes />
      <p>
        Öffne die Zylinderhähne mit C oder per Klick auf den roten Hebel. Er
        sitzt am Boden links neben der Feuertür. Halte A zum Öffnen des Reglers.
        Solange Regler und Hähne offen sind, hörst du Dampf entweichen. Schließe
        die Hähne nach dem Anrollen, damit die Lok wieder kräftiger zieht. Nach
        zwei Minuten Stand zeigt das Fahrpult „Wasser im Zylinder“. Fahre dann
        mindestens 25 m mit offenen Hähnen. Sonst schlägt es im Zylinder, beim
        zweiten Mal bricht der Zylinderdeckel.
      </p>
      <CabContact />
      <CabRules />
    </>
  );
}
function CabContact() {
  return (
    <p>
      Ohne Ziel folgt die Lok den gestellten Weichen. Für einen festen Halt
      wähle über „Fahrweg“ ein Gleis. Vor Wagen und Prellbock bremst du selbst.
      Fahre mit höchstens {IMPACT_KMH.shock} km/h auf, die Lok hält bei
      Pufferkontakt. Nach dem dumpfen Stoß kupple im Stand. Erst das metallische
      Klacken zeigt an, dass die Fahrzeuge verbunden sind.
    </p>
  );
}
function CabRules() {
  return (
    <p>
      Bei Signalen, Rangiergrenzen und Tempo bremst dich niemand. Die
      Bahnaufsicht schreibt aber mit: Ein Signal bei Halt zu überfahren kostet{' '}
      {mark(CAB_FINES['cab-signal'], 0)}, eine Rangierhalttafel ohne Zustimmung{' '}
      {mark(CAB_FINES['cab-limit'], 0)}. Am Signal fragst du mit F beim
      Fahrdienstleiter an. Die Freigabe über die Tafel gibst du im Stellwerk,
      nachdem du die Fahrtrichtung gewählt hast. Fährst du mehr als{' '}
      {SPEED_TOLERANCE_KMH} km/h zu schnell, zahlst du{' '}
      {mark(CAB_FINES['cab-speed'], 0)}, erneut erst nach dem Abbremsen. Das
      Fahrpult zeigt das erlaubte Tempo und kündigt ein niedrigeres auf dem
      Fahrweg an.
    </p>
  );
}
function CabRadioGuide() {
  return (
    <p>
      Mit F öffnest du am Fahrpult die „Anfrage ans Stellwerk“. Wähle im Stand
      ein Ziel per Klick oder Ziffer, mit 0 blätterst du weiter. Esc schließt
      die Anfrage. Bei mehreren Wegen kannst du ein Ausziehgleis wählen. Das
      automatische Stellwerk meldet sich, sobald der Weg frei ist. Im manuellen
      Betrieb stellst du den Weg und fragst „Wie sieht’s aus?“. Fahre selbst an.
      Der Rangierer meldet die Abstände 10, 5 und 2 Meter vor jedem Ziel und
      ruft dort „Stopp!“. Das gilt auch für Kartenziele. Beim Ankuppeln bleibt
      der Regler gesperrt, bis der Rangierer meldet, dass er wieder auf der
      Bühne ist. Halte am Zwischenziel, bis der letzte Wagen die Weiche geräumt
      hat. Melde mit F „Bin frei“ und lege für die nächste Fahrt die Steuerung
      um. Im Stand kannst du den Wunsch ändern oder zurücknehmen.
    </p>
  );
}
function CabGuide() {
  return (
    <>
      <CabDriving />
      <CabRadioGuide />
      <p>
        Der Regler sitzt bei der T 11 links, sonst mittig. Rechts findest du das
        Handrad und die Bremsventile für Zug und Lok. Halte die linke Maustaste
        und drehe das Handrad im Uhrzeigersinn für mehr Vorwärtsauslage oder
        ziehe die Nabe nach oben. Zum Öffnen ziehst du den Regler nach links,
        zum Schließen nach rechts. Ziehe den jeweiligen Bremsgriff nach links
        zum Anlegen, nach rechts zum Lösen. Bei der T 16.1 zeigen die großen
        Instrumente Kesseldruck und Tempo, die kleinen links den Leitungsdruck
        und rechts den Bremsdruck. Bei T 3 und T 11 liest du außen Kessel- und
        Bremsdruck ab, das Tempo bei der T 3 darunter und bei der T 11 neben dem
        Leitungsdruck in der Mitte.
      </p>
      <CabViews />
    </>
  );
}
function CabViews() {
  return (
    <p>
      „Feuerbüchse“ zeigt die Feuertür von links unten und macht das Feuer
      deutlicher hörbar. „Geradeaus“ bringt dich ans Fenster. „Rückwand“ zeigt
      den Blick nach hinten. „Fahrpult“ öffnet die Schieberegler. In der
      Außenansicht kehrt der Inspektor zurück. Mit ← oder → lehnst du dich
      hinaus und hörst die Strecke deutlicher. Erneut drücken holt dich zurück.
      Halte die rechte Maustaste und ziehe zum Umschauen. Nach einem Tabwechsel
      musst du die Bremse lösen und erneut Leistung geben. Wechsle die Richtung
      oder gib die Lok nur im Stand zurück. „Fortsetzen“ berücksichtigt bereits
      angekuppelte Zielwagen.
    </p>
  );
}
export function ShuntingSection() {
  return (
    <Section id="rangierauftraege" title="Rangieraufträge">
      <ShuntingIntro />
      <ShuntingProposal />
      <CabGuide />
      <p>
        <b>Zustellen.</b> Plane die Reihenfolge so, dass die Wagen beim Schieben
        in die Ladezone vor der Lok laufen. Die Lok setzt nicht selbstständig
        um. Wähle das Ladegleis im Rangierauftrag zum Be- oder Entladen.
        „Fahrziel setzen“ bewegt den ganzen Verband zum Zielpunkt. Mehr dazu
        unter „Wirtschaft → Transportaufträge und Ladearbeit“.
      </p>
      <p>
        <b>Unterbrechungen.</b> Bei einem belegten Weg, einem Signal auf Halt
        oder fehlendem Vorrat wartet die Lok. „Anhalten“ bremst den Verband,
        „Fortsetzen“ beginnt den unterbrochenen Schritt erneut.
      </p>
      <ShuntingIconLegend />
    </Section>
  );
}
