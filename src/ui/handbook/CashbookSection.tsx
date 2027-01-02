import {
  COAL_PRICE,
  FREIGHT_TARIFF,
  MISSED_STOP_PENALTY,
  TRAIN_FEE,
  WATER_PRICE,
} from '../../simulation/prices';
import {
  STAMP_FORGOTTEN,
  STAMP_FORGOTTEN_FINE,
  STAMP_GRACE,
  STAMP_LATE_FINE,
} from '../../simulation/stamp-state';
import { mark } from '../ledger/format';
import { Section } from './Figure';

function CoalRule() {
  return (
    <li>
      Unter <b>Kasse → Kohle</b> siehst du den Vorrat und die Bezugsquelle. In
      Westhafen bringst du Kohle von K2 oder K3 zum Kohlebansen im Bw. Nimm an
      der Dreiwegeweiche den Kohleast und an der Y-Weiche den rechten Ast zur
      Entladestelle. Wenn der Nachbar <b>Kohle kaufen</b> anbietet, wähle
      passende leere Wagen deiner Übergabe. Beim Beladen zahlst du{' '}
      {mark(COAL_PRICE.pit, 0)} je Tonne. Erst nach der Entladung an der
      Bekohlung steht die Kohle für deine Loks bereit.
    </li>
  );
}

function CashbookRules() {
  return (
    <ul>
      <li>
        Einnahmen: Fracht beim Abschluss einer Wagenzustellung (z. B. Schotter{' '}
        {mark(FREIGHT_TARIFF.Schotter, 0)} je t) und Zugleistungen beim Stempeln
        im Zugmeldebuch (Personenzug {mark(TRAIN_FEE.passenger, 0)}, verspätet
        die Hälfte).
      </li>
      <li>
        Ausgaben: Wasser ({mark(WATER_PRICE)} je m³) und Reparatur beim Start
        des Lokdienstes. Den Unterhalt der eigenen Fahrzeuge bucht das
        Kassenbuch einmal beim Dienstende als Sammelbetrag, anteilig nach der
        Zeit, in der die Fahrzeuge dir gehörten. Ein verfehlter Personenhalt
        kostet {mark(MISSED_STOP_PENALTY, 0)} Strafe. Stempeln ist{' '}
        {STAMP_GRACE / 60} Minuten nach Abfahrt kostenlos, danach kostet es{' '}
        {mark(STAMP_LATE_FINE, 0)}. Nach {STAMP_FORGOTTEN / 60} Minuten oder
        spätestens zum Dienstende gilt der Zug als vergessen:{' '}
        {mark(STAMP_FORGOTTEN_FINE, 0)}; die Zugleistung kannst du danach
        trotzdem noch stempeln. Pause kostet nichts.
      </li>
      <CoalRule />
    </ul>
  );
}

function PickupNote() {
  return (
    <p>
      Die Beschaffung erscheint bei verfügbarem Lieferweg. In Falkenried stehen
      gekaufte Fahrzeuge in Lindenau bereit. Fordere sie unter <b>Strecke</b>{' '}
      mit einer Übergabe an oder nimm sie auf der Rückfahrt einer eigenen
      Übergabe mit.
    </p>
  );
}

function BavarianFleet() {
  return (
    <>
      {' '}
      Für den Rangierdienst liefert Bayern die D II und die R 3/3. Die D II ist
      günstiger, die R 3/3 hat größere Vorräte. Für Güterzüge und Übergaben
      fährt die G 3/4 H bis 65 km/h. Für schwere Güterzüge auf Steigungen
      erreicht die G 5/5 bis zu 60 km/h, die Gt 2×4/4 bis zu 50 km/h. Die P 3/5
      N fährt Personen- und Eilzüge bis 90 km/h. Die D XI und die PtL 2/2 fahren
      mit den kurzen Lokalbahnwagen BCL Bay 05, CL Bay 06a und CL Bay 06b, die S
      3/6 mit den Schnellzugwagen AB4ü Bay 01 und 08 und C4ü Bay 11. Bei der
      badischen Staatsbahn bekommst du den ABBü für die I. und II. Klasse und
      den CCü für die III. Klasse. Der badische PPü, GwL Bay 96, Pw4ü Bay 06 und
      die sächsischen Pw4ü Sa 07 und Sa 18 sind Gepäckwagen ohne eigene
      Gepäckaufträge, der PwPostL Bay 06 ist ein Postwagen. Der oldenburgische
      PwPost befördert pro Auftrag bis zu 2 t Post oder Expressgut.
    </>
  );
}
function SaxonSeats() {
  return (
    <>
      Die preußischen Abteilwagen von 1883 und 1891 haben keinen Durchgang. AB
      beider Jahrgänge und ABi pr 91 und 96 bieten je 16 Plätze der I. und II.
      Klasse. BC beider Jahrgänge und beide BCi pr 91 haben 16 Plätze der II.
      und 24 der III. Klasse. C beider Jahrgänge und Ci pr 91 bieten 40 Plätze
      der III. Klasse, Di pr 91 und 94 je 32 der IV. Klasse. Für Expressgut
      eignet sich der Pwi pr 99, für Post der PPost pr 86. Alle fahren wie die
      badischen und württembergischen Durchgangswagen bis 60 km/h.{' '}
      <BadenSeats /> <ElCapacity /> Der sächsische Sommerwagen bietet 32 Plätze
      der III. Klasse, der beheizte Umbau ebenso viele der IV. Klasse. Litera A
      bietet 12 Plätze der I. und 32 der II. Klasse. Beide Lackierungen der
      Litera B haben 56 Plätze der II. Klasse. Litera C bietet 64 Plätze der
      III. oder nach der Umzeichnung der IV. Klasse. Der BC 39 bietet 16 Plätze
      der II. und 44 der III. Klasse, der C4 72 nach der Umzeichnung 64 Plätze
      der IV. Klasse. Litera E und Ci wü 05 haben je 52 Plätze der III. Klasse.
      In der IV. Klasse bietet der umgezeichnete E4 ebenfalls 52 Plätze, der Di
      wü 08 hat 40. Die sächsischen Zweiachser fahren bis 65 km/h. Der C Sa 95
      bietet 40 Plätze der III. Klasse, der BC von 1901 hat 12 Plätze der II.
      und 24 der III. Klasse. In der III. Klasse bieten der C4ü Sa 07 und der C4
      Sa 13 je 72 Plätze, beide Ausführungen des C4 Sa 11 mit Bremserhaus je 80.
      Beide sächsischen BCC bieten 40 Plätze der III. Klasse. In der II. Klasse
      hat der BCC von 1897 zusätzlich 18 Plätze, der von 1913 dagegen 24. Der
      ABB von 1897 bietet 6 Plätze der I. und 30 der II. Klasse, der von 1911
      entsprechend 12 und 36.
    </>
  );
}
function ExpressSeats() {
  return (
    <>
      Unter den preußischen Sechsachsern findest du den AB6ü für die I. und II.
      Klasse und den WL6ü mit 20 Schlafplätzen. Ein WL6ü fährt im
      Militärsonderzug mit. Preußische dreiachsige Durchgangswagen gibt es von
      der I. bis zur IV. Klasse als AB3i, BC3i, C3i, CD3i und D3i. Der BC3i
      bietet 42 Plätze. Der D3i Stettin ist für 90 km/h zugelassen, die übrigen
      für 80 km/h. Für die I. und II. Klasse gibt es den bayerischen ABi mit 27
      und die beiden sächsischen ABBü von 1893 und 1894 mit je 20 Plätzen. Der
      sächsische A4ü bietet 16 Plätze der I. Klasse. Den vierachsigen ABBü gibt
      es mit 32 Plätzen oder als Görlitzer Bauart von 1909 und 1913 mit je 38
      Plätzen. Der ABC4ü mit Mitteleinstieg bietet sowohl mit Gaslicht (1903)
      als auch mit elektrischer Beleuchtung (1904) 48 Plätze in drei Klassen.
      Der ABCCü von 1910 führt alle drei Klassen, der von 1914 bietet neben der
      II. und III. Klasse vier Schlafplätze. Die preußischen BCC von 1905 und
      1907 bieten je 18 Plätze der II. und 48 der III. Klasse bei 100 km/h. Bei
      gleichem Tempo bieten CC pr 04, pr 06, pr 12, pr 12a und pr 18 je 72
      Plätze der III. Klasse. Der gleich schnelle BB pr 18 hat 42 Plätze der II.
      Klasse.{' '}
    </>
  );
}
function PurchaseCatalogNote() {
  return (
    <p>
      Unter <b>Kasse → Beschaffung</b> suchst du über alle Reiter auch nach
      früheren Namen, Gattungszeichen und Musterblättern. Öffne eine Gattung und
      vergleiche Ladung, Sitzplätze und Kosten der Ausführungen. Ein Wappen
      filtert das Angebot und legt die Verwaltung für den Kauf fest. <b>Alle</b>{' '}
      hebt den Filter auf. <TenderChoice /> <ExpressSeats /> <SaxonSeats />
      <BavarianFleet /> Den Glaskasten gibt es als bayerische PtL 2/2 und als
      preußische T 2 für kurze Personenzüge. Bei Verbandswagen und den
      Bahnpostwagen Post, Post4ü und PwPost kannst du die Verwaltung wählen. Der
      GwL Bay 96 fasst 5 t Expressgut und benötigt zum Bremsen einen Bremser.
      Der württembergische GEP fasst ebenfalls 5 t Expressgut und fährt bis 60
      km/h. Für Postaufträge fasst der PwPostL Bay 06 bis zu 2 t, der PwPost bis
      zu 3 t, der Post 5 t und der Post4ü 6 t. Ist der Kauf gesperrt, steht der
      Grund darunter. Bei Loks zeigen die Details auch die Zuglast im Spiel.
    </p>
  );
}

export function CashbookSection() {
  return (
    <Section title="Kassenbuch und Kosten">
      <p>
        Hat die Kopfzeile eine <b>Kasse</b>, öffnest du dort das Kassenbuch.
        Jede Buchung zeigt Zeit, Grund und neuen Bestand. Vergleiche die
        Einnahmen aus Fracht und Zugleistungen mit den laufenden Kosten.
      </p>
      <CashbookRules />
    </Section>
  );
}

export function ProcurementSection() {
  return (
    <Section title="Fahrzeuge kaufen und abholen">
      <PurchaseCatalogNote />
      <p>
        Berücksichtige neben dem Kaufpreis den laufenden Unterhalt. Prüfe vor
        dem Kauf im Katalog, ob der Wagen zur Fracht passt. Eigene Reisezugwagen
        kannst du rangieren und kuppeln. Sie übernehmen keine Fahrgäste aus dem
        Fahrplan. Tischplätze im Speisewagen und Schlafplätze im
        CIWL-Schlafwagen zählen nicht als zusätzliche Reiseplätze.
      </p>
      <PickupNote />
    </Section>
  );
}

function TenderEngines() {
  return (
    <>
      Die preußische P 1 erreicht 70 km/h. Die P 2 zieht leichte Personenzüge in
      Preußen mit bis zu 80 km/h und in Mecklenburg mit bis zu 90 km/h. Die P
      3.1 beider Bahnen zieht auch leichte Eilzüge bis 90 km/h. Die P 6 zieht
      bei gleichem Tempo auch Eilgüterzüge. Die P 8 für schnelle Personenzüge
      gibt es aus Preußen und Mecklenburg sowie ab 1922 aus Baden und Oldenburg.
      Für leichte Nahgüterzüge und Übergaben reicht die G 1 mit 45 km/h. Die G
      4.1 bietet bei gleicher Höchstgeschwindigkeit mehr Zugkraft als die G 1.
      Für Nahgüterzüge und Übergaben erreicht die G 4.2 bis zu 55 km/h, die G
      4.3 bis zu 60 km/h. Die G 4.3 führt eine Tonne weniger Kohle mit. Die G 2
      fährt auch leichte Personenzüge bis 65 km/h. Die G 5.1 und die G 5.4
      übernehmen bei gleichem Tempo zusätzlich Eilgüterzüge. Für Nahgüterzüge
      und Übergaben fahren die G 3 aus Preußen, Mecklenburg und Elsaß-Lothringen
      sowie G 7.1, G 7.2 und G 7.3 bis zu 45 km/h. Die G 9 zieht bei gleichem
      Tempo auch Durchgangsgüterzüge. G 8 und G 8.1 erreichen 55 km/h. Die G 8.1
      aus Preußen, Mecklenburg und Elsaß-Lothringen hat mehr Zugkraft und führt
      4.500 Liter mehr Wasser mit. G 8.2 und G 8.3 erreichen 65 km/h und ziehen
      beim Anfahren weniger als die G 8.1. Die G 8.3 führt 3.500 Liter mehr
      Wasser als die G 8.2 mit, dafür eine Tonne weniger Kohle. Die G 10 aus
      Preußen und Elsaß-Lothringen zieht schwere Güterzüge mit bis zu 60 km/h.
      Für schwere Güterzüge bieten Preußen und Elsaß-Lothringen die G 12.1 mit
      60 km/h und die G 12 mit 65 km/h an. Die G 12 gibt es auch aus Baden und
      Württemberg. In Sachsen heißen beide XIII H.
    </>
  );
}

function TenderChoice() {
  return (
    <>
      {' '}
      <TenderEngines /> Die T 18 aus Preußen, Württemberg und Elsaß-Lothringen
      fährt in beiden Richtungen bis zu 100 km/h. Die T 5.1 aus Preußen und
      Oldenburg zieht leichte Personenzüge mit bis zu 75 km/h. Die preußische T
      5.2 führt bei gleichem Tempo 500 Liter mehr Wasser mit. Für schwerere
      Personenzüge bietet die T 6 bei gleichem Tempo mehr Zugkraft. Die
      württembergische T 5 zieht auch Eilzüge. Auf Nebenbahnen ziehen die
      preußischen T 9.1 und T 9.2 sowie die württembergische T 9 Personen- und
      Nahgüterzüge mit bis zu 60 km/h. Die T 9.3 fährt 65 km/h und fasst in
      Elsaß-Lothringen 2 t Kohle, in Preußen 2,8 t. Für häufige Halte bietet die
      T 12 beider Bahnen mehr Leistung als die gleich schnelle T 11. Die T 13
      aus Preußen, Oldenburg oder Elsaß-Lothringen zieht Nahgüterzüge und
      Übergaben mit bis zu 45 km/h und eignet sich für schweren Rangierdienst.
      Die T 13.1 aus Preußen und Oldenburg hat bei gleichem Tempo mehr Leistung
      und führt 1.000 Liter Wasser und 500 kg Kohle zusätzlich mit.{' '}
      <FreightTankEngines /> Die badische VI b fährt bis 80 km/h, die VI c bis
      90 km/h. Beide ziehen Personenzüge, Nahgüterzüge und Übergaben. Die
      sächsische I TV übernimmt auch Rangierfahrten.{' '}
    </>
  );
}

function FreightTankEngines() {
  return (
    <>
      Für schwere Güterzüge bis 65 km/h bieten Preußen und Elsaß-Lothringen die
      T 14 mit 11.000 Litern Wasser und 4 t Kohle an. Die preußische T 14.1
      fährt bis 70 km/h, zieht auch Personenzüge und führt 14.000 Liter Wasser
      sowie 4,5 t Kohle mit. Für Nahgüterzüge und Übergaben bis 40 km/h bieten
      die preußische T 15 und die T 16 aus Preußen und Elsaß-Lothringen jeweils
      7.000 Liter Wasser und 2,5 t Kohle. Die T 16 hat mit 172 kN mehr als
      doppelt so viel Anfahrzugkraft wie die T 15. Für schwere Übergaben bieten
      beide Bahnen die T 16.1 mit gleicher Anfahrzugkraft, 8.000 Litern Wasser
      und 3 t Kohle an. Für schwere Güter- und Personenzüge auf Steilstrecken
      bietet die T 20 254 kN Anfahrzugkraft. Sie fährt bis zu 65 km/h.{' '}
    </>
  );
}

function BadenSeats() {
  return (
    <>
      {' '}
      Der Bi bad 98 bietet 36 Plätze der II. Klasse, der Bi bad 12 hat 44. Die
      BCi bad 95 und 11 haben je 16 Plätze der II. Klasse und 28 bzw. 36 der
      III. Klasse. Der Cid 87 bietet 40 Plätze der III. Klasse. Die Ci bad 92,
      01 und 10 bieten 44, 60 bzw. 70 Plätze der III. Klasse. Der Di bad 11
      bietet 44 Plätze der IV. Klasse. Die ABBi bad 96 und 99 bieten je 12
      Plätze der I. und 40 der II. Klasse. Der ABBi bad 03 hat 10 Plätze der I.
      und 39 der II. Klasse. Der ABCCi bad 02 bietet 6 Plätze der I., 16 der II.
      und 30 der III. Klasse. In der III. Klasse bietet der CCi bad 97 Platz für
      68 Reisende, die CCi bad 99 und 02 für je 72.
    </>
  );
}

function ElCapacity() {
  return (
    <>
      {' '}
      Bei der E.L. bieten beide AB3 je 5 Plätze der I. und 27 der II. Klasse,
      der ABBü 8 und 30. Der E.L. D3 bietet 60 Plätze der IV. Klasse. Eigene
      E.L. PPü erhalten keine Gepäckaufträge. Die Talbot-Wagen Omt und OOmt(u)
      fassen 25 bzw. 39 t Eisenerz. Ohne Erzauftrag bleiben sie leer. Beim E.L.
      Gci wählst du beim Kauf dauerhaft zwischen 40 Plätzen der III. Klasse und
      5 t Stückgut.
    </>
  );
}
