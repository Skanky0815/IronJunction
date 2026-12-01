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

export function InterlockingChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-interlocking">
      <OverviewSection />
      <LeverSection />
      <SignalSection />
      <MarkerSection />
      <RouteSection />
      <OccupancySection />
      <FlankSection />
      <MovementSection />
      <MessagesSection />
    </div>
  );
}
