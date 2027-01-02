import { TransferRequest } from './JointTransfer';
import { TrainLogFigure } from './TrainLogFigure';
import { Section } from './Figure';
import { EMERGENCY_CLEARANCE_PRICE, NIGHT_FEE } from '../../simulation/prices';
import { mark } from '../ledger/format';

function OrderItem() {
  return (
    <li>
      Im Handbetrieb bestimmst du die Reihenfolge. Halte für eine Zugkreuzung
      zwei ausreichend lange Bahnsteiggleise frei. Die Automatik kann dann beide
      Züge gleichzeitig auf den Bahnhof zufahren lassen. Wird ein Gegenzug im
      Bahnhof bereitgestellt, halte sein Gleis schon vor der Abfahrt frei. Mit{' '}
      <b>Vorlassen</b> ziehst du einen wartenden Zug beim Nachbarn vor. In der
      Automatik wartet ein Zug beim Nachbarn, wenn abgestellte Wagen die
      Einfahrt versperren und kein passendes Ausweichgleis frei ist. Räume das
      gemeldete Gleis. Die Automatik hält die Strecke für die Rückfahrt der
      Übergabelok frei. Für eine fällige Rückfahrt vom Wendebahnhof kann die
      Automatik einen Durchgangszug ins Ausweichgleis leiten. Bei der letzten
      Fahrt eines Takts kann der Personenzug schon am Bahnsteig warten, während
      der Gegenzug durchfährt. Halte dafür ein separates Bahnsteiggleis frei.
    </li>
  );
}

function LineOverviewItem() {
  return (
    <li>
      <b>Strecke</b> zeigt den Bezirk deines Dienstorts. Auch Orte, an denen du
      noch keinen Dienst übernehmen kannst, produzieren und verbrauchen Waren.
      Gefüllte Schilder zeigen fahrende Züge, der Pfeil ihre Richtung. Helle
      Schilder mit Haltstrich zeigen wartende Züge. Querstriche trennen die
      Blockabschnitte. „Nach Fahrplan“ zeigt die erwartete Position eines
      Reisezuges. Außerhalb deines Dienstorts bündelt Westhafen Wagen aus Dg,
      die binnen 25 Minuten eintreffen. Ein Zug kann bis zu drei Orte bedienen.
      Nach jedem Halt zeigt die Karte die verbleibenden Wagen. Eichenfeld
      erreichst du im Regionalnetz nur über Großstadt. Überfahren, Antippen oder
      Tab zeigt Gattung, Laufweg und Wagenladungen. Zustellungen an deine
      Betriebe sind hervorgehoben. Über <b>Gesamtnetz</b> erreichst du die
      Karten der anderen Bahnen, die farbigen Felder am Kartenrand führen zu
      deren Nachbarn und <b>Zu meinem Dienstort</b> bringt dich zurück. Wähle
      einen Bahnhof für seine Gleise, Übergaben und Lager. Am Dienstort
      wechselst du über die Betriebsnamen zwischen den Lagern. Eingang,
      Verarbeitung und Ausgang zeigen, welche Waren fehlen und was zur Abholung
      bereitsteht. Mit <b>Nach Lindenau anfordern</b> bestellst du Wagen zum
      Anschlussbahnhof. Nach der Ankunft wählst du sie dort für die Übergabe
      nach Falkenried aus. Mit dem Pfeil zwischen Karte und Bahnhofsinfos
      blendest du die Karte aus und schaffst dort mehr Platz. Bei geplanten
      Übergaben sichert die Zusage das Aufnahmegleis und den nötigen Platz zum
      Absetzen. Abgestellte Wagen belegen weiterhin ihren Platz, bis sie
      abgeholt oder umgesetzt werden.
    </li>
  );
}

export function TimetableSection() {
  return (
    <Section title="Fahrplan und Zugmeldebuch">
      <TrafficGuide />
      <TrainLogFigure />
      <ul>
        <TrainLogItem />
        <OrderItem />
        <LineOverviewItem />
      </ul>
    </Section>
  );
}

export function WaitingSection() {
  return (
    <Section title="Warum fährt der Zug nicht?">
      <ol>
        <li>
          Prüfe oben rechts, ob die Betriebszeit läuft. Wähle die Lok und lies
          im Inspektor das Fahrziel und den Wartegrund. Bei einem Signalhalt
          bleibt das Ziel vorgemerkt.
        </li>
        <li>
          <b>Weg belegt?</b> Halte Shift gedrückt und suche den genannten Zug.
          Prüfe, ob der letzte Wagen die Weiche schon geräumt hat. Zum Ankuppeln
          an stehende Wagen brauchst du eine Rangierfahrt.
        </li>
        <li>
          <b>Signal auf Halt?</b> Öffne das Stellwerk über die Meldung. Zeige
          auf den gesperrten Hebel, um den Grund zu lesen. Prüfe bei einer
          Ausfahrt auch die Erlaubnis am Blockapparat. Die Reihenfolge erklärt
          „Stellwerk → Streckenblock“.
        </li>
        <li>
          <b>Auftrag unterbrochen?</b> Öffne „Meldungen“ und prüfe den
          betroffenen Schritt. Stelle eine fehlende Handweiche am Gleis und
          setze den pausierten Rangierauftrag fort.
        </li>
      </ol>
    </Section>
  );
}

function EmergencyItem() {
  return (
    <li>
      Haben sich Bahnhof und Strecken festgefahren, ordnet der Rettungsring
      neben der Uhr eine <b>Noträumung</b> an, auch tagsüber. Sie kostet{' '}
      {mark(EMERGENCY_CLEARANCE_PRICE, 0)}, setzt die laufenden Fahrplanfahrten
      zurück und beendet den Tag. Beim Lokumlauf gehen die abgehängten
      Reisezugwagen mit der Lok zurück. Noch nicht angekuppelte Güterwagen
      bleiben stehen. Eigene Übergaben auf dem Rückweg behalten Wagen und Ladung
      und stehen am Morgen auf einem freien Übergabegleis, sonst vor dem
      Einfahrsignal. Andere eigene Fahrzeuge bleiben stehen, ihre Fahraufträge
      enden. Die Noträumung ist jederzeit erneut möglich und kostet jedes Mal.
    </li>
  );
}

export function DayEndSection() {
  return (
    <Section title="Dienstende und Noträumung">
      <ul>
        <li>
          Bei Tagesabrechnung fragt dich das Spiel um 21:00 Uhr, ob du den
          Dienst beenden willst. Bereits gemeldete Züge können auch nach 21:00
          Uhr beim Nachbarn abfahren. Mit <b>Weiterspielen</b> bleibt der Knopf{' '}
          <b>Dienst beenden</b> neben der Uhr, bis du den Tag abschließt.
        </li>
        <li>
          Der Dialog zeigt die Tagesbilanz, laufende Fahrten und noch geplante
          Züge mit Startzeit. Warte, bis alle Fahrten des Tages beendet sind und
          die Drehscheibe stillsteht. Danach beginnt der nächste Tag um 08:00
          Uhr mit dem gewohnten Fahrplan, und der Spielstand wird automatisch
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
      Prüfe vor der Abfahrt Fahrzeit und Restvorrat für die geplante Strecke.
      Lok, Last, Wagen und Bremsen bestimmen das Tempo. Kohle und Wasser werden
      auch draußen verbraucht; bleibt die Lok liegen, verlangt die Bahnaufsicht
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
      Je nach Angebot des Nachbarn kannst du leere Wagen beladen lassen oder
      Wagen für offene Transporte abholen. Bei getrennten Streckengleisen nutzt
      die Rückfahrt das Einfahrgleis. Unter <b>Strecke</b> beim Nachbarbahnhof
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
      Wagenbedarf. Der Nachbar stellt die Wagen bereit, schickt sie aber erst,
      wenn du sie dort mit einer Übergabe anforderst.
    </p>
  );
}

function OwnTransferText() {
  return (
    <>
      <p>
        Eigene Übergaben fährst du selbst: Den vollständigen Verband auf einem
        Übergabegleis anhalten, Rangierfahrt einstellen und die eigene Lok
        auswählen. Im Inspektor <b>Übergabe vorbereiten</b> öffnen, den
        Zielbahnhof wählen und die Zugbildung prüfen.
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
    <Section title="Übergaben mit Nachbarbahnhöfen">
      <TransferRequest />
      <p>
        <b>Expressgut.</b> Meldet die Disposition einen Expressgutwagen, hole
        ihn am Zugschluss ab. Stelle ihn zum Entladen an den Güterschuppen. Beim
        nächsten Halt des gemeldeten Zuges schiebst du den leeren Wagen an den
        Zugschluss und wählst im Wageninspektor „Dem D beistellen“. Der Wagen
        ist für diese Rückfahrt reserviert. Verpasst du den Halt, bleibt der
        Wagen für die nächste Fahrt stehen.
      </p>
      <p>
        <b>Abholung auf Abruf.</b> Stelle abholbereite oder leere Wagen zusammen
        auf ein freies Übergabegleis. Halte an beiden Enden Platz für die Lok
        frei und löse die Fahrstraße auf. Kupple die Rangierlok ab und wähle im
        Wageninspektor „Zur Abholung melden“, solange die Übergabelok wartet.
        Prüfe bei einer Ablehnung Zuglänge und Bremsverteilung.
      </p>
      <h3>Mit der eigenen Lok fahren</h3>
      <OwnTransferText />
    </Section>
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
    <Section title="Bahnsteighalt und Durchfahrt">
      <ul>
        <li>
          Die Einfahrstraße bestimmt das Gleis. Wähle für Reisezüge einen
          ausreichend langen Bahnsteig mit passender Ausfahrt, für Dg ein
          Gütergleis. Bei falscher Einfahrt meldet sich der Lokführer. Im
          Mehrspielerbetrieb kann die Automatik stark verspätete Personenzüge
          über ein schnelleres Gleis einfahren lassen. Je nach Linie lässt sich
          der Halt bis zur Mindesthaltezeit verkürzen.
        </li>
        <li>
          Die Türen öffnen sich zum Bahnsteig, auch die Ladetüren und die
          Bremserhaustür des zweiachsigen Postwagens. Auch bei freier Ausfahrt
          wartet der Zug, bis der Fahrgastwechsel beendet ist und die Türen
          geschlossen sind. Wendet die Lok über ein Umfahrgleis, steigen die
          Reisenden vor dem Abkuppeln aus und nach dem Ankuppeln wieder ein.
        </li>
        <li>
          Für eine Durchfahrt brauchst du einen freien Weg durch den Bahnhof.
          Auch Züge ohne planmäßigen Halt beachten Signale. Wartet ein Zug vor
          der Ausfahrt, prüfe im Stellwerk die Streckenerlaubnis, die Belegung
          und die Annahme durch den Nachbarbahnhof.
        </li>
        <SpeedItem />
      </ul>
    </Section>
  );
}

function TrainLogItem() {
  return (
    <li>
      In Falkenried im <b>Zugmeldebuch</b> hat jede Fahrt des Tages eine eigene
      Zeile. Die Zugnummer bleibt bis zur Ankunft beim Nachbarn gleich. Die
      Rückfahrt hat eine eigene Nummer. Eine Linie markiert den nächsten Zug.
      Hat ein Zug die Betriebsstelle verlassen, bestätigst du ihn mit{' '}
      <b>Stempeln</b>. Erst dann wird die Zugleistung bezahlt. Unter dem Knopf
      steht, bis wann das ohne Strafe geht. Später gestempelt oder ganz
      vergessen kostet Strafe, siehe „Wirtschaft → Kassenbuch und Kosten“.
    </li>
  );
}

function StationTraffic() {
  return (
    <>
      <p>
        Eichenfeld erreichst du über die Stichbahn aus Großstadt. Zwischen
        Großstadt und Rosenburg fahren die Züge über Westhafen. Dort teilt sich
        der Personenverkehr die Strecke nach Falkenried mit den Übergaben.
        Hinter der Straßenunterführung zweigt die Strecke von P2 ab. Halte die
        gemeinsame Unterführung für die Gütereinfahrt aus Rosenburg frei.
      </p>
      <p>
        Im Handbetrieb nimmst du den Zug vom Nachbarn an. Er fährt selbst bis
        zum Einfahrsignal und folgt deiner Fahrstraße. Durchfahrten und
        gewöhnliche Bahnsteighalte erledigt der Lokführer. Steht Rangierarbeit
        an, übernimmst du den Zug nach dem Halt und bei Reisezügen nach dem
        Ausstieg. Das gilt auch bei automatischem Stellwerk.
      </p>
      <PassengerHandover />
    </>
  );
}
function PassengerHandover() {
  return (
    <p>
      Bei einer Wende setzt du die Lok ans Ausfahrende. Die Reisezugwagen
      bleiben zusammen. Beim Personenzug mit Güterbeförderung (PmG) stellst du
      ankommende Fracht zur Entladung ab. In Kleinwalde kannst du leere und
      abholbereite Wagen für die Fahrt über Lindenau ankuppeln. Der ganze Zug
      muss an den Bahnsteig passen. Die mitgegebenen Wagen kommen mit derselben
      Garnitur leer oder mit neuer Fracht zurück. Wähle an der Zuglok{' '}
      <b>Bereit für den Dienst</b>. Der Lokführer übernimmt Richtung und
      Zugfahrt. Nach dem Einstieg wartet er auf Abfahrtszeit und freie Ausfahrt.
      Im Handbetrieb bleiben Zugmeldung, Streckenblock und Signale deine
      Aufgabe. Stemple nach der Abfahrt die gemeinsame Fahrplanzeile einmal.
      Güterzüge und Lokleerfahrten meldest du nach der Zugbildungsprüfung über
      die Übergabe an.
    </p>
  );
}

function TrafficGuide() {
  return (
    <>
      <p>
        Im <b>Fahrplan</b> erkennst du durchgehende Züge an derselben Zugnummer.
        Durchgangsgüterzüge erscheinen erst bei Bedarf. Achte auf die
        Ankündigung und halte in gemeinsamen Partien die Einfahrt frühzeitig
        frei, damit der Zug ohne Zwischenhalt einfahren kann. Die Zeiten der
        Gegenzüge hängen vom besetzten Nachbarbahnhof ab. Sonderzüge können für
        den Regelverkehr später oder vor der letzten Zugübergabe früher
        eingeplant werden. Achte auf die angekündigte Zeit und halte die
        Durchfahrt frei. Im Regionalnetz hält der Oldenburger Salonzug als D 209
        und D 210 in Westhafen und Rosenburg. Beim D-Zug können Lok und
        Wagenreihung wechseln. Prüfe vor dem Beistellen von Expressgut die
        Zuglänge. Verspätungen können die Rückfahrt verschieben. „Vorlassen“
        gilt nur für die gewählte Zugfahrt. „Zugläufe im Netz“ zeigt geplante
        Abfahrten und die Ankunft am Ziel. Im Regionalnetz kennzeichnet „durch“
        eine Durchfahrt. Öffne „Lokbedarf je Bw“ für den Tagesbedarf
        einschließlich Rangierloks und Reserve. „Dienste“ gibt an, wie oft Loks
        für Wartung oder Vorräte pausieren. Mit Stern markierte Übergaben können
        sich bei Ankunft des Dg noch ändern. „Lokbedarf im Reiseverkehr“ zeigt
        die festen Zugfolgen und Pausenzeiten. Die Planung löst keine Lokdienste
        aus. Darunter stehen die Soll- und Ist-Zeiten deines Bahnhofs. Bei
        manuellen Fahrten siehst du die Richtzeiten vor Ort. Ein Strich
        bedeutet, dass es für diesen Streckenpunkt keine Zeitvorgabe gibt.
      </p>
      <StationTraffic />
    </>
  );
}
