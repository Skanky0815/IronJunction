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
      Westhafen bringst du Kohle von K2 oder K3 zu einem der beiden
      Entladegleise im Bw. Wenn der Nachbar <b>Kohle kaufen</b> anbietet, wähle
      passende leere Wagen deiner Übergabe. Beim Beladen zahlst du{' '}
      {mark(COAL_PRICE.pit, 0)}
      je Tonne. Erst nach der Entladung an der Bekohlung steht die Kohle für
      deine Loks bereit.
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
      Die Beschaffung erscheint bei verfügbarem Lieferweg. In Westhafen stellt
      der nächste Dg aus Falkenried mit ausreichend Platz deine Einkäufe auf G5
      ab. Halte das Gleis frei. In Falkenried kommt die Lieferung mit der
      Übergabe aus Lindenau auf ein freies Übergabegleis. Unter <b>Bestellt</b>{' '}
      kannst du dort stattdessen die Selbstabholung für die Rückfahrt deiner
      eigenen Übergabe wählen. Solange es noch unbeladen beim Nachbarn steht,
      kannst du <b>Doch liefern lassen</b> wählen.
    </p>
  );
}

function PurchaseCatalogNote() {
  return (
    <p>
      Unter <b>Kasse → Beschaffung</b> trennen Reiter Loks, Personen- und
      Gepäckwagen und Güterwagen; die Suche findet Bauart, Kürzel oder Variante
      über alle Reiter. Ein Klick auf eine Familie zeigt ihre Ausführungen mit
      Preis, Unterhalt und Kaufknopf. Ein Wappen filtert das Angebot und legt
      die Verwaltung für den Kauf fest. Der gewählte Reiter bleibt offen, auch
      wenn die Verwaltung dort keine Bauart anbietet. Unter <b>Alle</b> siehst
      du alle Verwaltungen. Unter dem badischen Wappen findest du die VI c für
      Personenzüge bis 90 km/h, Nahgüterzüge und Übergaben. Unter dem
      sächsischen Wappen findest du die I TV für Personen- und Nahgüterzüge,
      Übergaben und Rangierfahrten. Unter dem bayerischen Wappen findest du die
      R 3/3 für den Rangierdienst, die D XI und die PtL 2/2 mit den kurzen
      Lokalbahnwagen BCL Bay 05, CL Bay 06a und CL Bay 06b sowie die S 3/6 für
      Schnellzüge mit AB4ü Bay 01 und 08 und C4ü Bay 11. Den GwL Bay 96 findest
      du als eigenen Lokalbahn-Gepäckwagen, den Pw4ü Bay 06 unter „Vierachsige
      Gepäckwagen“ und den PwPostL Bay 06 unter „Bahnpostwagen“. Bei
      Verbandswagen und den Bahnpostwagen Post, Post4ü und PwPost kannst du die
      Verwaltung wählen. Der GwL Bay 96 fasst 5 t Expressgut und benötigt zum
      Bremsen einen Bremser. Für Postaufträge fasst der PwPostL Bay 06 bis zu 2
      t, der PwPost bis zu 3 t, der Post 5 t und der Post4ü 6 t. Ist der Kauf
      gesperrt, steht der Grund darunter. Ein Klick auf den Namen zeigt Bild und
      Daten: Sitzplätze oder Ladegewicht, Waren im Spiel und bei Loks die
      Zuglast im Spiel.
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
        Fahrplan.
      </p>
      <PickupNote />
    </Section>
  );
}
