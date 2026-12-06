import { Section } from './Figure';

export function TimetableSection() {
  return (
    <Section title="Fahrplan und Zugmeldebuch">
      <ul>
        <li>
          Personenzug alle 30 min, Schnellzug und Durchgangsgüterzug alle zwei
          Stunden, Militärsonderzüge ohne festen Takt, Übergabe auf Anforderung.
          Gegen 10:20 und 16:20 Uhr kreuzen zwei Personenzüge an Gleis 1 und 2.
          Bei Verspätung wartet der erste Zug auf seinen Gegenzug.
        </li>
        <li>
          Das <b>Zugmeldebuch</b> zeigt Soll- und Ist-Zeiten, Verspätung (rot,
          etwa <b>+3 Min.</b>) und die nächsten geplanten Züge. Hat ein Zug die
          Betriebsstelle verlassen, bestätigst du ihn mit <b>Stempeln</b>; erst
          dann wird die Zugleistung bezahlt.
        </li>
        <li>
          Gerade Nummern fahren nach Westhafen, ungerade nach Lindenau. Wollen
          mehrere Züge gleichzeitig einfahren, hat der Personenzug Vorrang; im
          manuellen Stellwerk ziehst du mit <b>Vorlassen</b> einen wartenden Zug
          vor. Der Grund des Wartens steht im Tooltip der Zeile.
        </li>
        <li>
          Je Leistung wählst du die Lok aus den freigegebenen Bauarten; ein
          Wechsel ist möglich, solange der Zug außerhalb wartet.
        </li>
      </ul>
    </Section>
  );
}

function OwnTransferText() {
  return (
    <>
      <p>
        <b>Übergaben</b> in der Kopfzeile zeigt je Nachbarbahnhof, welche
        Fahrzeuge dort stehen und welche Ware auf Abholung wartet.
      </p>
      <p>
        Eigene Übergaben fährst du selbst: Im Inspektor einer eigenen Lok{' '}
        <b>Übergabe nach Lindenau</b> oder <b>Westhafen</b> wählen. Die Lok
        bekommt eine Zugnummer (Üb mit Wagen, Lz allein), steht im Zugmeldebuch
        und fährt als Zugfahrt bis zum Streckenende; Signale und Streckenblock
        stellst du wie sonst. Mitfahren dürfen nur abholbereite oder leere
        Wagen. Die Ladung wird erst bei Ankunft gebucht und bezahlt, danach
        steht der Zug im Nachbarbahnhof. Leere Wagen werden dort mit wartender
        Ware beladen. Unter <b>Übergaben</b> wählst du die Wagen für die
        Rückfahrt und meldest sie an; der Rest bleibt stehen. Nach der
        Streckenfahrzeit fährt der Zug ein, hält vor dem Einfahrsignal, und ab
        dort fährst du.
      </p>
    </>
  );
}

export function TransferSection() {
  return (
    <Section title="Übergabe aus Lindenau">
      <ol>
        <li>
          <b>Fahrplan → Übergabe</b> anfordern. Die Übergabelok bringt sechs
          Wagen (und gekaufte Fahrzeuge) und hält vor dem Einfahrsignal N.
        </li>
        <li>
          Nach gesicherter Einfahrt stellt sie die Wagen auf Übergabe III ab,
          setzt über den Westkopf und Gleis 2 um und fährt über P2 wieder aus.
        </li>
        <li>
          Für die Abholung stellst du einen Zug aus abholbereiten oder leeren
          Wagen allein auf Gleis 3–5 ab (mindestens 90 m von den Gleisenden,
          höchstens 200 m mit Lok), kuppelst die Rangierlok ab und meldest ihn
          auf der Übergabeseite <b>zur Abholung</b>.
        </li>
        <li>
          Die Übergabelok kuppelt, wechselt die Richtung und zieht den Zug nach
          Lindenau. Die Ladung wird dort gebucht und bezahlt.
        </li>
      </ol>
      <OwnTransferText />
    </Section>
  );
}

function PassengerTrainItem() {
  return (
    <li>
      Der Personenzug (T 11 mit Pw3 direkt hinter der Lok und vier Abteilwagen:
      B3, zwei C3 und D3) hält zwei Minuten am Bahnsteig und tauscht Gepäck aus.
      Er hält an dem Bahnsteiggleis, auf das du ihn mit der Einfahrfahrstraße
      schickst, Gleis 1 oder 2; im Automatikbetrieb nimmt er Gleis 1, der
      Gegenzug Gleis 2. Führt die Fahrstraße auf ein Gleis ohne Bahnsteig,
      entfällt der Halt und das Kassenbuch bucht eine Strafe. Das hohe
      Zugführerabteil des Pw3 zeigt zur Lok. Beim Fahrgastwechsel öffnen sich
      Abteil- und Gepäcktüren zur Bahnsteigseite und bleiben offen, bis die
      Ausfahrt gestellt ist; dann schließen sie, und der Zug fährt einige
      Sekunden später an.
    </li>
  );
}

export function PassengerSection() {
  return (
    <Section title="Personen- und Durchgangsverkehr">
      <ul>
        <PassengerTrainItem />
        <li>
          Der Schnellzug fährt mit P 8, Pw4ü, fünf Durchgangswagen der ersten
          bis dritten Klasse und Gepäck-/Postwagen ohne Halt durch. Der
          Durchgangsgüterzug fährt mit einer G 8.1 und 20 Wagen. Der Pwg steht
          direkt hinter dem Tender; sein erhöhtes Dienstabteil zeigt zur Lok.
          Naht ein Schnellzug, wartet der Güterzug auf einem freien Gleis 3–5
          und wird überholt; halte dafür ein Harfengleis frei.
        </li>
        <li>
          Die Nachbarbahnhöfe nehmen Züge nur mit freiem Gleis an; sonst wartet
          der Zug am Ausfahrsignal.
        </li>
        <li>
          Schlepptenderloks fahren mit dem Tender voran höchstens 45 km/h.
        </li>
      </ul>
    </Section>
  );
}
