import { Section } from './Figure';

export function LinkedSection() {
  return (
    <Section title="Gemeinsam spielen">
      <ul>
        <li>
          Wähle im Menü <b>Gemeinsam spielen</b> und übernimm Falkenried oder
          Westhafen. Gib den Einladungscode aus dem Feld <b>Partie</b> weiter.
          Dein Mitspieler trägt ihn im selben Menü ein und führt den anderen
          Bahnhof.
        </li>
        <li>
          Eine Übergabe zum Mitspieler meldest du wie jede andere an. Sie fährt
          erst ab, wenn er den Zug annimmt. Danach steuert er Lok und Wagen, bis
          er sie zurückschickt. Auf der eingleisigen Strecke fährt immer nur ein
          Zug.
        </li>
        <li>
          Pausieren und Verlangsamen wirken sofort für beide. Fortsetzen und
          schnelleres Tempo müssen beide bestätigen. Verliert einer die
          Verbindung, warten beide Bahnhöfe.
        </li>
        <li>
          Die Partie speichert sich laufend in deinem Browser. Du setzt sie im
          selben Menü unter <b>Fortsetzen</b> fort. Dienstende und Noträumung
          gibt es hier nicht.
        </li>
      </ul>
    </Section>
  );
}
