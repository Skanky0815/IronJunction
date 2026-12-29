import { RESCUE_FEE } from '../../simulation/rescue';

function DamageList() {
  return (
    <ul>
      <li>
        <b>Kein Wasser.</b> Nach der letzten Warnung reicht der Kessel noch 300
        m. Dann löscht der Lokführer das Feuer. Fährst du selbst, nimmt der
        Kessel Schaden: 2 % des Kaufpreises.
      </li>
      <li>
        <b>Rost verschlackt.</b> Bei 40 kg Schlacke geht das Feuer aus.
      </li>
      <li>
        <b>Rauchkammer voll.</b> Bei 8 kg Lösche verzieht sich die Tür: 0,5 %.
      </li>
      <li>
        <b>Wasser im Zylinder.</b> Nur beim Selbstfahren mit geschlossenen
        Hähnen: 1 %.
      </li>
    </ul>
  );
}

export function Damage() {
  return (
    <>
      <h3>Wenn die Lok liegen bleibt</h3>
      <p>
        Schäden kommen nie zufällig. Der Lokführer warnt dich vorher über Funk.
        Hörst du nicht darauf, bremst die Lok ab, sobald sie frei von Weichen
        steht, und fährt nicht mehr aus eigener Kraft.
      </p>
      <DamageList />
      <p>
        Der Lokstatus nennt Schaden, Kosten und Ziel. Repariert wird im
        Lokschuppen zusammen mit dem übrigen Verschleiß. Ohne Wasser genügt auch
        ein Wasserkran, bei verschlacktem Rost die Schlackengrube. Kupple die
        Schlepplok dort ab und starte den Dienst im Lokstatus. In Westhafen
        stellst du die defekte Lok allein auf die Drehscheibe. Ab dort zieht die
        Winde sie in den Stand.
      </p>
    </>
  );
}

export function Rescue() {
  return (
    <>
      <h3>Abschlepplok</h3>
      <p>
        Jede eigene Lok kann schleppen. Hast du keine frei, wähle die defekte
        Lok aus und fordere für {RESCUE_FEE} M eine Abschlepplok bei einem
        Nachbarbahnhof an. Sie kommt nach fünf Minuten Vorbereitung als Lz und
        hat Vorrang. Im manuellen Stellwerk gibst du ihr wie jedem Zug die
        Zustimmung und stellst die Einfahrt. Findet sie kein freies Gleis,
        wartet sie am Einfahrsignal. Sobald sie steht, kannst du sie übernehmen.
      </p>
      <p>
        Bist du fertig, stelle sie auf ein Bahnhofsgleis und schicke sie über
        „Übergabe vorbereiten“ zurück: allein als Lz oder mit Wagen als
        Übergabe. Hängt die defekte Lok mit im Zug, wird sie beim Nachbarn
        repariert und kommt nach einer halben Stunde Arbeit von selbst zurück.
        Unterhalt und Vorräte der Abschlepplok zahlt der Nachbar.
      </p>
      <p>
        Fehlt deinem Bahnhof ein Wasserkran, die Bekohlung, eine Schlackengrube
        oder ein Rauchkammerplatz, erledigt der Nachbarbahnhof diese Arbeit bei
        jeder Ankunft. Wasser und Kohle bezahlst du.
      </p>
    </>
  );
}
