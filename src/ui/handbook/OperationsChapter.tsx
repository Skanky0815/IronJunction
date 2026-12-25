import { linkedServer } from '../../application/linked-request';
import { LinkedSection } from './LinkedSection';
import { TransferFormationSection } from './TransferFormationSection';
import { RadioSection } from './RadioSection';
import { TrackAreasSection } from './TrackAreasSection';
import { MapSection, SaveSection } from './OperationsStation';
import {
  DayEndSection,
  PassengerSection,
  TimetableSection,
  TransferSection,
  WaitingSection,
} from './OperationsTraffic';

export function OperationsChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-operations">
      <MapSection />
      <TrackAreasSection />
      <RadioSection />
      <WaitingSection />
      <TimetableSection />
      <PassengerSection />
      <TransferSection />
      <TransferFormationSection />
      {linkedServer() && <LinkedSection />}
      <DayEndSection />
      <SaveSection />
    </div>
  );
}
