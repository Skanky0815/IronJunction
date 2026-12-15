import {
  COAL_PRICE,
  FREIGHT_TARIFF,
  MISSED_STOP_PENALTY,
  START_BALANCE,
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
      Kohle kommt von der Zeche Lindenau für {mark(COAL_PRICE.pit, 0)} je t,
      bezahlt beim Beladen der Wagen. Steht deine eigene Übergabe in Lindenau,
      lässt du dort unter <b>Kohle kaufen</b> leere, passende Wagen direkt
      beladen. Die Wagen bringst du selbst zur Bekohlung; erst beim Entladen
      landet die Kohle im Bansen.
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
      Unter <b>Bestellt</b> kannst du stattdessen{' '}
      <b>Selbst in Lindenau abholen</b> wählen. Das Fahrzeug steht dann in
      Lindenau bereit und lässt sich bei der Rückfahrt deiner eigenen Übergabe
      mitnehmen. Solange es dort noch unbeladen steht, schickt{' '}
      <b>Doch liefern lassen</b> es zurück in die normale Lieferung.
    </p>
  );
}

function PurchaseCatalogNote() {
  return (
    <p>
      Unter <b>Beschaffung</b> trennen Reiter Loks, Personen- und Gepäckwagen
      und Güterwagen; die Suche findet Bauart, Kürzel oder Variante über alle
      Reiter. Ein Klick auf eine Familie zeigt ihre Ausführungen mit Preis,
      Unterhalt und Kaufknopf. Ein Wappen filtert das Angebot und legt die
      Verwaltung für den Kauf fest. Der gewählte Reiter bleibt offen, auch wenn
      die Verwaltung dort keine Bauart anbietet. Unter <b>Alle</b> siehst du
      alle Verwaltungen. Bei Loks zeigt das Wappen die Herkunft, bei
      Verbandswagen kannst du die Verwaltung wählen. Ist der Kauf gesperrt,
      steht der Grund darunter. Ein Klick auf den Namen zeigt Bild und Daten:
      Sitzplätze oder Ladegewicht, Waren im Spiel und bei Loks die Zuglast im
      Spiel.
    </p>
  );
}

export function CashbookSection() {
  return (
    <Section title="Kassenbuch und Kosten">
      <p>
        <b>Kasse</b> in der Kopfzeile zeigt den Kassenbestand und öffnet das
        Kassenbuch. Du startest mit {mark(START_BALANCE, 0)}. Jede Buchung steht
        dort mit Zeit, Grund und neuem Bestand.
      </p>
      <CashbookRules />
      <PurchaseCatalogNote />
      <p>
        Kaufpreis und Unterhalt je Bauart stehen im Katalog und unter
        Fahrzeugkosten im Kassenbuch. Unter Beschaffung kaufst du Loks und die
        dreiachsigen Abteilwagen, die Vierachser CC, ABC4 und AB4, die
        D-Zugwagen AB4ü, B4ü, BC4ü und C4ü, die Gepäckwagen Pw, Pw3, Pw4 und
        Pw4ü, den PwPost sowie Güterwagen. Die nächste Übergabe aus Lindenau
        liefert sie. Den Pwg aus dem Reiter <b>Güterwagen</b> reihst du direkt
        hinter Lok oder Tender ein. Baumuster, Länge und Achsabstände findest du
        im Katalog. Eigene Abteil- und Gepäckwagen werden leer geliefert und
        lassen sich rangieren und kuppeln. Sie ersetzen keine Wagen des
        fahrplanmäßigen Personenzugs. Eigene Reisezugwagen befördern keine
        Fahrgäste oder Gepäck. Der PwPost übernimmt Postaufträge. Im
        fahrplanmäßigen Personenzug fährt der Pw3 direkt hinter der Lok und
        tauscht am Bahnsteig Gepäck aus. Im D-Zug folgt der Pw4ü hinter der P8;
        dieser Zug hält am Bahnsteig von Gleis 2.
      </p>
      <PickupNote />
    </Section>
  );
}
