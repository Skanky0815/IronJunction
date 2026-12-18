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
        Öffne <b>Betriebe</b> oder klicke einen Betrieb auf der Karte an. Zeige
        auf die Lagerbalken, um die Mengen zu sehen. Das Fadenkreuz neben dem
        Namen führt dich zum Betrieb.
      </p>
      <StockFigures />
      <StockNotes />
      <p>
        Vergleiche die Betriebszeit mit der Zeile <b>Verladung</b> im
        Tagesablauf. Ein Betrieb kann produzieren, während die Verladung ruht.
      </p>
    </Section>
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
