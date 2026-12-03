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
import {
  ExampleSection,
  LimitsSection,
  StationsSection,
} from './InterlockingStations';

export function InterlockingChapter() {
  return (
    <div className="hb-chapter" data-testid="handbook-interlocking">
      <OverviewSection />
      <StationsSection />
      <LeverSection />
      <SignalSection />
      <MarkerSection />
      <RouteSection />
      <OccupancySection />
      <FlankSection />
      <MovementSection />
      <ExampleSection />
      <MessagesSection />
      <LimitsSection />
    </div>
  );
}
