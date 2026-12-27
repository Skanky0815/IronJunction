import { CashbookSection, ProcurementSection } from './CashbookSection';
import { CommoditySection } from './CommoditySection';
import { StockFigures } from './StockFigures';
import { Section } from './Figure';
import { LoadingSection } from './LoadingSection';

export function EconomyChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-economy">
      <IndustrySection />
      <CommoditySection />
      <LoadingSection />
      <CashbookSection />
      <ProcurementSection />
    </div>
  );
}

function IndustrySection() {
  return (
    <Section title="Betriebe und Lagerbestände" open>
      <p>
        Öffne <b>Betriebe</b> oder klicke den Betrieb oder seinen Ladestreifen
        an. Stapel zeigen den Füllstand, Lagerbalken beim Überfahren die genaue
        Menge. Das Fadenkreuz führt zum Betrieb.
      </p>
      <p>
        In Westhafen zeigt der Wagenzettel zuerst das Ladegleis, danach den
        Ladehof an G4 oder den Dg nach Falkenried. Bringe offene Wagen mit der T
        16.1 von G1 zur Kohleverladung auf K2 oder K3. Beide Gleise teilen sich
        den Vorrat und können gleichzeitig laden. Auf K1 am roten Speicher lädst
        du Fisch in den Nm oder den sächsischen Fischwagen, auf F1 Schnittholz
        auf Rungenwagen. Gedeckte Wagen laden Kartoffeln auf F2 und Stückgut auf
        L1. Stelle die Wagen vollständig zwischen die Markierungen und kupple
        die Lok ab. Auf K1 und F1 kannst du beidseits der Weiche laden. Halte
        die Weiche frei.
      </p>
      <HarbourGoods />
      <StockFigures />
      <StockNotes />
      <ProductionHours />
    </Section>
  );
}

function ProductionHours() {
  return (
    <p>
      Vergleiche die Betriebszeit mit der Zeile <b>Verladung</b> im Tagesablauf.
      Ein Betrieb kann produzieren, während die Verladung ruht. In Falkenried
      hörst du Säge und Brecher nur bei laufender Produktion, auch gedämpft im
      Betriebsfenster. Die Lautstärke für Maschinen, Verladung und Türen regelst
      du unter „Optionen → Audio → Industrie &amp; Gewerbe“.
    </p>
  );
}

function StockNotes() {
  return (
    <ul>
      <li>
        <b>Eingang.</b> Sinkt der Vorrat unter die Markierung, fehlt Nachschub.
        Prüfe vor der nächsten Lieferung, wie viel Ware schon unterwegs ist. Sie
        zählt erst nach dem Entladen zum Lagerbestand.
      </li>
      <li>
        <b>Verarbeitung.</b> Stockt die Produktion, prüfe, ob der nötige
        Rohstoff fehlt oder das Lager für die fertige Ware voll ist.
      </li>
      <li>
        <b>Ausgang.</b> Ab der Markierung steht Ware zur Abholung bereit. Der
        Balken unterscheidet frei verfügbare und bereits für Transporte
        reservierte Mengen.
      </li>
    </ul>
  );
}

function HarbourGoods() {
  return (
    <p>
      Im Fahrplanbetrieb bringt der Dg leere Kohlewagen nach G5. Lade sie auf K2
      oder K3 und stelle die Wagen mit Ziel Falkenried zusammengekuppelt in die
      Mitte von G6. Ziehe die T 16.1 ab. Sobald die Gruppe abholbereit ist,
      sucht die Disposition eine freie Trasse für den Gegenzug. Der Dg hält auf
      G2, zieht nach Osten vor und setzt an die Gruppe zurück.
    </p>
  );
}
