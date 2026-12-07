import { TransferFormationSection } from './TransferFormationSection';
import { CashbookSection } from './CashbookSection';
import { RadioSection } from './RadioSection';
import { TrackAreasSection } from './TrackAreasSection';
import { CatalogSection, GoodsSection } from './OperationsGoods';
import { MapSection, SaveSection, StationSection } from './OperationsStation';
import {
  DayEndSection,
  PassengerSection,
  TimetableSection,
  TransferSection,
} from './OperationsTraffic';

export function OperationsChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-operations">
      <StationSection />
      <MapSection />
      <TrackAreasSection />
      <RadioSection />
      <TimetableSection />
      <DayEndSection />
      <TransferSection />
      <TransferFormationSection />
      <PassengerSection />
      <GoodsSection />
      <CashbookSection />
      <CatalogSection />
      <SaveSection />
    </div>
  );
}
