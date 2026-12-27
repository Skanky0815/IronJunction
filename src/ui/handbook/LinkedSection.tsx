import { Section } from './Figure';

function LinkedTrains() {
  return (
    <>
      <li>
        Durchgehende Fahrplanzüge kommen mit der Lok, den Wagen und der Ladung
        an, die beim Mitspieler abgefahren sind. Verspätete Züge des Tages
        fahren auch nach 21 Uhr weiter. Takt und Zugbildung gelten für beide
        Bahnhöfe. Bei mehreren Garnituren kann der nächste Personenzug schon
        unterwegs sein, während der vorige noch zurückfährt. Halte für die
        Zugkreuzung ein zweites Bahnsteiggleis frei. Bei gleichem Rang lässt die
        Automatik einen bereits übergebenen Zug zuerst einfahren, wenn sein
        Fahrweg frei ist.
      </li>
      <li>
        Eine Übergabe zum Mitspieler meldest du wie jede andere an. Sie fährt
        erst ab, wenn er den Zug annimmt. Danach steuert er Lok und Wagen, bis
        er sie zurückschickt. Haltet für die Einfahrt ein ausreichend langes
        Gleis frei. Zwischen euch kann nur eine eigene Übergabe zugleich fahren.
      </li>
    </>
  );
}

export function LinkedSection() {
  return (
    <Section title="Gemeinsam spielen">
      <ul>
        <li>
          Wähle unter <b>Gemeinsam spielen</b> eine Strecke und übernimm einen
          der beiden Bahnhöfe. Gib den Einladungscode aus dem Feld <b>Partie</b>{' '}
          weiter. Dein Mitspieler trägt ihn im selben Menü ein und führt den
          anderen Bahnhof.
        </li>
        <LinkedTrains />
        <li>
          Pausieren und Verlangsamen wirken sofort für beide. Fortsetzen und
          schnelleres Tempo müssen beide bestätigen. Verliert einer die
          Verbindung, warten beide Bahnhöfe.
        </li>
        <li>
          Die Partie speichert sich laufend in deinem Browser. Im selben
          Browserprofil kannst du sie unter <b>Fortsetzen</b> oder mit dem
          Einladungscode wieder öffnen. Der Code allein ersetzt keinen
          Spielstand. Dienstende und Noträumung gibt es hier nicht.
        </li>
      </ul>
    </Section>
  );
}
