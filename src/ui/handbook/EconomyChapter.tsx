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
        Ladehof an G4 oder den Zielort. Weise den offenen Wagen auf G1 Kohle zu
        und bringe sie mit einer der beiden T 16.1 zur Verladung auf K2 oder K3.
        Beide Gleise teilen sich den Vorrat und können gleichzeitig laden. Auf
        K1 am roten Speicher lädst du Fisch in den Nm-Kühlwagen, den sächsischen
        Wärmeschutzwagen N oder den Fischwagen, auf F1 Schnittholz auf
        Rungenwagen. Gedeckte Wagen laden Kartoffeln auf F2 und Stückgut auf L1.
        Stelle die Wagen vollständig zwischen die Markierungen und kupple die
        Lok ab. Auf K1 und F1 kannst du beidseits der Weiche laden. Halte die
        Weiche frei.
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
        Rohstoff fehlt oder das Lager für die fertige Ware voll ist. In Oststadt
        braucht die Mühle Getreidesäcke und die Ziegelei Ton und Kohle.
      </li>
      <li>
        <b>Ausgang.</b> Jede Menge steht zur Abholung bereit. Der Balken
        unterscheidet frei verfügbare und bereits für Transporte reservierte
        Mengen. Im Regionalbetrieb brauchen der Kohlehandel in Eichenfeld und
        die Umschlaglager in Westhafen Nachschub von außen. Die Warenbilanz
        unter „Fahrplan“ → „Zugläufe im Netz“ zeigt dir den Tagesbedarf, die
        regionale Produktion und die nötige Einfuhr. Bleiben nach den gemischten
        Zügen mindestens 396 t Kohle offen, fährt ein Ganzzug aus der Westmark.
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
      In Westhafen bietet Großstadt den Dg aus der Westmark an, Rosenburg den
      aus der Ostheide. Gib im Stellwerk die Zustimmung und stelle die Einfahrt
      auf ein freies langes Gütergleis, etwa G5 oder G6. Löse nach dem Halt die
      Fahrstraße auf. Kupple die Zuglok ab und fahre sie allein ins Bw. Fasse
      Kohle und Wasser und erledige fällige Wartung im Schuppen. Sortiere die
      Wagen mit der Hafenlok nach Laufweg. Wagen für Großstadt und Eichenfeld
      können gemeinsam fahren. Schicke Wagen für Lindenau mit der Falkenrieder
      Gruppe oder über Rosenburg. Hinter Rosenburg trennen sich die Wege nach
      Oststadt und über Lindenau nach Kleinwalde. Stelle den Pwg ans Lokende,
      kupple die Hafenlok ab und wähle an der Wagengruppe „An Streckenlok
      übergeben“. Wähle als Ziel den ersten Bahnhof auf dem Laufweg.
    </p>
  );
}
