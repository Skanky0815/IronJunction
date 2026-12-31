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
        du Fisch in den Nm, den sächsischen Wärmeschutzwagen N oder den
        Fischwagen, auf F1 Schnittholz auf Rungenwagen. Gedeckte Wagen laden
        Kartoffeln auf F2 und Stückgut auf L1. Stelle die Wagen vollständig
        zwischen die Markierungen und kupple die Lok ab. Auf K1 und F1 kannst du
        beidseits der Weiche laden. Halte die Weiche frei.
      </p>
      <HarbourGoods />
      <TownSupply />
      <HarbourTownSupply />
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
      Ein Betrieb kann produzieren, während die Verladung ruht. Am Wagen hörst
      du, wann die Kolonne arbeitet. Im Betriebsfenster hörst du die Arbeit im
      Betrieb gedämpft. Die Lautstärke regelst du unter „Optionen → Audio →
      Industrie &amp; Gewerbe“.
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
        <b>Ausgang.</b> Jede Menge steht zur Abholung bereit. Der Balken
        unterscheidet frei verfügbare und bereits für Transporte reservierte
        Mengen.
      </li>
    </ul>
  );
}

function TownSupply() {
  return (
    <p>
      In Falkenried versorgst du die Stadt. Sie braucht an einem Tag etwa zwei
      Wagen Kohle und einen Wagen Ziegel. Kohle entlädst du an der Ladestraße
      neben dem Bansen, Ziegel dahinter an der Freiladerampe. Ziehe die Wagen
      dafür am Güterschuppen bis hinter Hs G vor und drücke sie zurück. Fo 1
      stellt beide Weichen: − führt von Gleis 5 zum Güterschuppen, + vom
      Güterschuppen zur Ladestraße. Für das Zurückdrücken gibst du Hs G frei.
      Für die Abholung reicht Fo 1 in +. Stückgut, Post, Fisch und Kartoffeln
      gehören an den Güterschuppen, dort arbeiten zwei Kolonnen. Lindenau nimmt
      Schotter und Schnittholz auch über den eigenen Bedarf hinaus ab.
    </p>
  );
}

function HarbourTownSupply() {
  return (
    <p>
      Westhafen ist eine Kreisstadt und braucht fast dreimal so viel wie
      Falkenried. Rechne am Tag mit sechs Wagen Kohle und acht bis zehn Wagen
      Fisch, Kartoffeln, Schnittholz und Stückgut. Alles entlädst du am Ladehof
      G4, die Ware kommt von K1, K2, K3, F1, F2 und L1. Wer G4 nur mit einzelnen
      Wagen bedient, kommt nicht nach: Sammle Gruppen und kaufe bei Bedarf Wagen
      zu. Was im Hafen übrig bleibt, nimmt die Großstadt jederzeit ab. Wähle sie
      bei „Beladen bei …“ als Ziel und schicke den Wagen als eigene Übergabe
      dorthin.
    </p>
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
