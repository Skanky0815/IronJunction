import { Section } from './Figure';
import { EMERGENCY_CLEARANCE_PRICE, NIGHT_FEE } from '../../simulation/prices';
import { mark } from '../ledger/format';

function OrderItem() {
  return (
    <li>
      Gerade Nummern fahren nach Westhafen, ungerade nach Lindenau. Sind beim
      Nachbarn mehrere Züge fällig, fährt der Personenzug zuerst ab; im
      manuellen Stellwerk ziehst du mit <b>Vorlassen</b> einen wartenden Zug
      vor. Im automatischen Stellwerk ordnet die Zuglenkung Einfahrt und
      Kreuzungen selbst. Im manuellen Stellwerk entscheidest du allein: Die Züge
      fahren bis zum nächsten Halt zeigenden Signal und folgen deinen
      Fahrstraßen, der D hält am Bahnsteig der gestellten Fahrstraße. Der Grund
      des Wartens steht im Tooltip der Zeile.
    </li>
  );
}

function LineOverviewItem() {
  return (
    <li>
      <b>Strecke</b> zeigt die Strecken nach Westhafen und Lindenau mit ihren
      Blockabschnitten. Gefüllte Zugschilder fahren, helle mit Haltstrich warten
      am Signal; angebotene Züge stehen noch beim Nachbarn. Überfahren, Antippen
      oder Tab zeigt Gattung, Ziel und jeden Wagen mit Ladung und Ziel;
      Zustellungen an deine Betriebe sind hervorgehoben. Ein Klick auf einen
      Nachbarbahnhof zeigt darunter Gleise, Lager, Transporte und die Kachel
      „Übergabe“. Bei geplanten Übergaben sichert die Zusage das Aufnahmegleis
      und den nötigen Platz zum Absetzen. Abgestellte Wagen belegen weiterhin
      ihren Platz, bis sie abgeholt oder umgesetzt werden.
    </li>
  );
}

export function TimetableSection() {
  return (
    <Section title="Fahrplan und Zugmeldebuch">
      <ul>
        <li>
          Personenzug alle 30 min, D um 9:20 und 18:20 Uhr mit Halt, S und Dg
          zweistündlich, Sonderzüge ohne Takt, Übergabe auf Anforderung. Um
          10:20 und 16:20 Uhr kreuzen zwei Personenzüge an Gleis 1 und 2. Beide
          fahren nach dem Fahrgastwechsel ab, ohne aufeinander zu warten.
        </li>
        <li>
          Im <b>Zugmeldebuch</b> unter <b>Fahrplan</b> hat jede Fahrt des Tages
          eine eigene Zeile. Die Zugnummer bleibt bis zur Ankunft beim Nachbarn
          gleich. Die Rückfahrt hat eine eigene Nummer. Vergleiche Soll- und
          Ist-Zeiten. Verspätungen stehen in Rot, etwa <b>+3 Min.</b> Eine Linie
          markiert den nächsten Zug. Hat ein Zug die Betriebsstelle verlassen,
          bestätigst du ihn mit <b>Stempeln</b>. Erst dann wird die Zugleistung
          bezahlt. Unter dem Knopf steht, bis wann das ohne Strafe geht. Später
          gestempelt oder ganz vergessen kostet Strafe, siehe Kassenbuch.
        </li>
        <OrderItem />
        <LineOverviewItem />
      </ul>
    </Section>
  );
}

function EmergencyItem() {
  return (
    <li>
      Haben sich Bahnhof und Strecken festgefahren, ordnet der Rettungsring
      neben der Uhr eine <b>Noträumung</b> an, auch tagsüber. Sie kostet{' '}
      {mark(EMERGENCY_CLEARANCE_PRICE, 0)}, setzt die laufenden Fahrplanfahrten
      zurück und beendet sofort den Tag wie oben. Eigene Übergaben auf dem
      Rückweg behalten Wagen und Ladung und stehen am Morgen auf einem freien
      Übergabegleis, sonst vor dem Einfahrsignal. Andere eigene Fahrzeuge
      bleiben stehen, ihre Fahraufträge enden. Die Noträumung ist jederzeit
      erneut möglich und kostet jedes Mal.
    </li>
  );
}

export function DayEndSection() {
  return (
    <Section title="Dienstende">
      <ul>
        <li>
          Der Betriebstag geht von 08:00 bis 21:00 Uhr; nachts beginnen keine
          planmäßigen Fahrten. Um 21:00 Uhr fragt die Meldung <b>Dienstende</b>,
          ob du den Tag beendest. Mit <b>Weiterspielen</b> bleibt der Knopf{' '}
          <b>Dienst beenden</b> neben der Uhr, bis du den Tag abschließt.
        </li>
        <li>
          Beenden geht erst, wenn kein Zug mehr auf der Strecke oder in der
          Einfahrt ist; die Meldung nennt, auf welche Züge du noch wartest, und
          zeigt die Tagesbilanz. Danach beginnt der nächste Tag um 08:00 Uhr mit
          dem gewohnten Fahrplan, und der Spielstand wird automatisch
          gespeichert.
        </li>
        <li>
          Abgestellte Fahrzeuge, Lokstandorte, Weichen und Ladungen bleiben.
          Fahraufträge, Rangieraufträge, Fahrstraßen, Streckenblöcke und offene
          Zugmeldungen werden aufgelöst. Die Betriebe arbeiten über Nacht in
          ihren Arbeitszeiten weiter, soweit Lager und Rohstoffe reichen. Je
          eigener Lok kostet die Nacht {mark(NIGHT_FEE, 0)} Pauschale.
        </li>
        <EmergencyItem />
      </ul>
    </Section>
  );
}

function OwnTransferLine() {
  return (
    <p>
      Die Außenstrecke ist nach Westhafen 5 km, nach Lindenau 9 km lang.
      Fahrzeit und Tempo ergeben sich aus Lok, Last, Wagen und Bremsregel; beide
      Dialoge zeigen sie vorab mit dem Restvorrat. Kohle und Wasser werden auch
      draußen verbraucht; bleibt die Lok liegen, verlangt die Bahnaufsicht
      Strafe. Bei freier Einfahrt kommt der Zug mit Fahrt an, sonst hält er vor
      der Grenze. Im Handbetrieb nimmst du den Rückzug mit <b>Zustimmen</b> an
      und stellst die Einfahrstraße. Sobald der Zug die Strecke geräumt hat,
      drücke am Endfeld <b>Rückblocken</b>. Erst am Haltepunkt im Bahnhof
      übernimmst du den Zug. Im automatischen Stellwerk wählt er ein freies
      Übergabegleis, auf das der ganze Zug zwischen den Sperrsignalen passt. Ist
      keines geeignet, wartet er vor dem Einfahrsignal.
    </p>
  );
}

function OwnTransferReturn() {
  return (
    <p>
      Leere Wagen werden dort mit wartender Ware beladen, und der Nachbar stellt
      die regulären Übergabewagen für offene Transporte bereit, die sonst die
      fremde Übergabe bringen würde. Unter <b>Strecke</b> beim Nachbarbahnhof
      öffnest du in der Kachel „Übergabe“ den konkreten Zug, wählst die Wagen
      für die Rückfahrt und meldest sie an; übrige eigene Wagen bleiben stehen,
      nicht gewählte Übergabewagen gehen mit ihrer Ware an den Nachbarn zurück.
      Kommt neuer Bedarf hinzu, solange die Lok dort steht, holst du mit{' '}
      <b>Wagen für offene Transporte bereitstellen</b> weitere Wagen.
    </p>
  );
}

function TransferDraftInstructions() {
  return (
    <p>
      Im manuellen Betrieb kannst du Sollzeiten als <b>Entwurf speichern</b>
      und die Fahrt später im Zugmeldebuch öffnen. Im Güterwagenzettel weist du
      Leerwagen ein Ziel zu. Die Fahrt zeigt Sollzeit und aktuelle
      Abfahrtsprognose. Der Nachbar meldet den Rückzug nach dem Rangieren mit
      seiner tatsächlichen Wagenreihung an. Du kannst die Lok als <b>Lz</b>
      zurückholen. Unter <b>Strecke</b> meldest du auch ohne eigene Fahrt
      Wagenbedarf. Der Nachbar bietet bei fertiger Ladung oder Platzbedarf
      selbstständig eine Übergabe an.
    </p>
  );
}

function OwnTransferText() {
  return (
    <>
      <p>
        Eigene Übergaben fährst du selbst: Den vollständigen Verband auf einem
        Übergabegleis anhalten, Rangierfahrt einstellen und die eigene Lok
        auswählen. Im Inspektor <b>Übergabe vorbereiten</b> öffnen, Lindenau
        oder Westhafen wählen und die Zugbildung prüfen.
      </p>
      <TransferDraftInstructions />
      <p>
        Zum Vorbereiten der Fahrt wählst du <b>Übergabe anmelden</b>. Öffne im
        zuständigen Stellwerk das Streckenfeld und drücke bei deiner Üb (mit
        Wagen) oder Lz (Lok allein) auf <b>Anfragen</b>. Ist die Strecke belegt
        oder der Bahnhof voll, bleibt die Anfrage offen. Bei einer geplanten
        Fahrt prüft der Nachbar Aufnahme und Absetzen gemeinsam. Steht die
        Zusage, hole am Feld <b>Empfang</b> die Erlaubnis, lege die Fahrstraße
        fest und ziehe das Signal. Ist der letzte Wagen ausgefahren, drücke am
        Anfangsfeld <b>Vorblocken</b>. <b>Übergabe abmelden</b> gibt den Platz
        zurück. Im Automatikbetrieb genügt <b>Übergabe starten</b>. Mitfahren
        dürfen nur abholbereite oder leere Wagen. Die Ladung wird erst bei
        Ankunft gebucht und bezahlt, danach steht der Zug im Nachbarbahnhof.
      </p>
      <OwnTransferReturn />
      <OwnTransferLine />
    </>
  );
}

export function TransferSection() {
  return (
    <Section title="Übergabe aus Lindenau">
      <ol>
        <li>
          Unter <b>Strecke → Lindenau</b> in der Kachel „Übergabe“ anfordern;
          Lindenau schickt jedes Mal eine G 8.1 oder eine G 3. Eine neue
          Übergabe gibt es erst, wenn die letzte zurück ist. Die Übergabelok
          bringt nur für offene Aufträge benötigte Wagen sowie gekaufte
          Fahrzeuge. Beladene Wagen setzen verfügbare Ware voraus. Ohne Bedarf,
          Kauf oder abholbereiten Zug bleibt sie in Lindenau.
        </li>
        <TransferStationItem />
        <li>
          Für die Abholung stellst du einen Zug aus abholbereiten oder leeren
          Wagen allein auf einem Bahnhofsgleis ab (mindestens 90 m von den
          Gleisenden, höchstens 200 m mit Lok und Pw), kuppelst die Rangierlok
          ab und meldest ihn im Inspektor eines seiner Wagen <b>zur Abholung</b>
          , solange die Übergabelok im Bahnhof wartet.
        </li>
        <TransferPickupItem />
      </ol>
      <TransferBrakeText />
      <OwnTransferText />
    </Section>
  );
}

function TransferStationItem() {
  return (
    <li>
      Automatisch wählt sie ein freies geeignetes Bahnhofsgleis; manuell folgt
      sie deinen Einfahrfahrstraßen abschnittsweise. Nach dem Abstellen des Pw
      zieht die Lok ins westliche Ausziehgleis, fährt über ein freies Gleis ins
      östliche Ausziehgleis und kuppelt den Pw von der anderen Seite. Den Weg
      dorthin wählt die Automatik selbst; ist keiner frei, wartet die Lok. Im
      manuellen Stellwerk folgt sie deinen Rangierfahrstraßen, auch über ein
      anderes Gleis, und wartet am Ende jeder Fahrstraße auf die nächste. Das
      gilt für alle Rangierfahrten: Das Ziel bleibt, nur der Weg ändert sich.
      Hinter Ra 10 ist eine Rangierfreigabe nötig. Danach zieht sie den Pw nach
      Lindenau.
    </li>
  );
}

function TransferPickupItem() {
  return (
    <li>
      Bei einer reinen Abholung meldest du den Zug direkt nach der Anforderung.
      Die Übergabelok setzt ihren Pw vor dem Ankuppeln erneut um und zieht den
      Zug mit dem Pw direkt hinter der Lok nach Lindenau. Die Ladung wird dort
      gebucht und bezahlt.
    </li>
  );
}

function PassengerTrainItem() {
  return (
    <li>
      Der Personenzug (T 11 mit Pw3 direkt hinter der Lok und vier Abteilwagen:
      B3, zwei C3 und D3) hält zwei Minuten am Bahnsteig und tauscht Gepäck aus.
      Er hält an dem Bahnsteiggleis, auf das du ihn mit der Einfahrfahrstraße
      schickst, auch wenn du erst während der Anfahrt auf das andere Gleis
      wechselst. Der Lokführer funkt, wenn der Bahnsteig fehlt, der Zug zu lang
      ist oder die Weiterfahrt unmöglich ist. Prüfe die Einfahrt vor der
      Freigabe. Erst ein tatsächlich verfehlter Halt kostet eine Strafe. Die
      Automatik weicht bei Bedarf auf ein freies Bahnsteiggleis aus. Beim
      Fahrgastwechsel öffnen sich Abteil- und Gepäcktüren zur Bahnsteigseite.
      Auch bei später Freigabe der Ausfahrt wartet der Zug vor dem Anfahren 2,5
      Sekunden, bis die Türen geschlossen sind.
    </li>
  );
}

function ExpressGoodsItem() {
  return (
    <li>
      An manchen Tagen kündigt die Disposition <b>Expressgut</b> an: Der
      morgendliche D bringt einen dreiachsigen gedeckten Wagen II c 13 am
      Zugschluss, den sein Personal am Bahnsteig abkuppelt. Stelle ihn zügig zum
      Güterschuppen und entlade das Expressgut. Zum abendlichen D schiebst du
      denselben Wagen mit der Rangierlok an den Zugschluss und wählst{' '}
      <b>Dem D beistellen</b>. Verpasst du den Halt, fährt der D ohne ihn; der
      Wagen wartet auf den nächsten D.
    </li>
  );
}

function SpeedItem() {
  return (
    <li>
      Ein Zug fährt höchstens so schnell wie sein langsamstes Fahrzeug; die
      Wagenwerte stehen im Katalog. Schlepptenderloks fahren mit dem Tender
      voran höchstens 45 km/h. Bei Zügen mit Wagen begrenzt außerdem das
      Bremsgewicht. Im Fahrzeugfenster zeigt „Zulässig“ die gerade geltende
      Grenze und ihren Grund.
    </li>
  );
}

export function PassengerSection() {
  return (
    <Section title="Personen- und Durchgangsverkehr">
      <ul>
        <PassengerTrainItem />
        <li>
          Der D fährt mit P 8, Pw4, vier vierachsigen Abteilwagen (CC, ABC4) und
          Gepäck-/Postwagen. Er hält drei Minuten am Bahnsteig, bevorzugt auf
          Gleis 2. Der S fährt mit S 9, Pw4ü und fünf Durchgangswagen ohne
          planmäßigen Halt durch, beachtet aber Halt zeigende Signale. Der
          Durchgangsgüterzug fährt mit 20 Wagen, abwechselnd mit G 8.1 und G 10.
          Der Militärsonderzug fährt immer mit G 10. Beim Dg steht direkt hinter
          dem Tender der Pwg mit dem Dienstabteil zur Lok. Kesselwagen mit
          Petroleum oder Spiritus fahren ohne Ladearbeit durch. Für Überholungen
          und Ausweichhalte nutzt die Automatik Gleis 3–5. Ist die Übergabe
          schon unterwegs, bleibt ihr letztes geeignetes Gleis für die Einfahrt
          frei. Während die Übergabe im Bahnhof ist, lässt die Automatik bei
          freier Außenstrecke einen abfahrbereiten Personenzug vor dem nächsten
          Gegenzug ausfahren.
        </li>
        <ExpressGoodsItem />
        <li>
          Die Nachbarbahnhöfe nehmen Züge nur mit freiem Gleis an; sonst wartet
          der Zug am Ausfahrsignal.
        </li>
        <SpeedItem />
      </ul>
    </Section>
  );
}

function TransferBrakeText() {
  return (
    <p>
      Jede Übergabe muss genug Bremsgewicht für 30 km/h haben; mit mehr
      besetzten Bremsen darf sie schneller fahren, bis zur Grenze von Fahrzeugen
      und Strecke. Bei eigenen Übergaben teilst du die Bremser in der
      Zugbildungsprüfung ein; alle übrigen Züge, auch Personen- und eigene
      Zugfahrten, besetzen nach denselben Regeln die Handbremsen, die sie für
      die Höchstgeschwindigkeit ihrer Fahrzeuge brauchen. Bei Zugfahrten stehen
      Bremser an diesen Bremsen und blicken zur Lok; beim Rangieren und an
      abgestellten Wagen erscheinen sie nicht. Abteilwagen und PwPost haben
      neben der durchgehenden Bremse eine Handbremse im Bremserhaus, die nur
      besetzt zählt. Die D-Zugwagen AB4ü, B4ü, BC4ü und C4ü bremsen nur
      durchgehend und fahren ohne Bremser. Die Zugbildung wählt nötigenfalls
      Bremsvarianten der benötigten Wagen. Auch der Abholzug muss genügend
      Bremsgewicht und verteilte Bremsen haben: höchstens acht ungebremste
      Wagenachsen hintereinander. Bei Ablehnung Wagen mit Handbremse einreihen
      oder den Zug verkürzen. Eine offene Omk-Bremserbühne zählt ebenso wie eine
      Handbremse im Bremserhaus. Die Anzeige im Übergabefenster zeigt den
      aktuellen Lokverband.
    </p>
  );
}
