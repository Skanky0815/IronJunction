import { CashbookSection } from './CashbookSection';
import { RadioSection } from './RadioSection';
import { CatalogSection, GoodsSection } from './OperationsGoods';
import { MapSection, SaveSection, StationSection } from './OperationsStation';
import {
  PassengerSection,
  TimetableSection,
  TransferSection,
} from './OperationsTraffic';

export function OperationsChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-operations">
      <StationSection />
      <MapSection />
      <RadioSection />
      <TimetableSection />
      <TransferSection />
      <PassengerSection />
      <GoodsSection />
      <CashbookSection />
      <CatalogSection />
      <SaveSection />
    </div>
  );
}
