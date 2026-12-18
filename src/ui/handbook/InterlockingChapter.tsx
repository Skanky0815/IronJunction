import {
  LeverSection,
  MarkerSection,
  OverviewSection,
  SignalSection,
} from './InterlockingBasics';
import {
  FlankSection,
  MovementSection,
  OccupancySection,
  RouteSection,
} from './InterlockingOperation';
import { MessagesSection } from './InterlockingHelp';
import { BlockSection } from './BlockSection';

export function InterlockingChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-interlocking">
      <OverviewSection />
      <LeverSection />
      <SignalSection />
      <MarkerSection />
      <RouteSection />
      <OccupancySection />
      <BlockSection />
      <FlankSection />
      <MovementSection />
      <MessagesSection />
    </div>
  );
}
