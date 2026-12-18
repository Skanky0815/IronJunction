import type { GameState } from '../../shared/types';
import { ShuntingSection } from './ShuntingSection';
import { CouplingSection, ModeSection, SelectSection } from './VehicleBasics';
import { KeyboardSection, ServiceSection } from './VehicleService';
import { CatalogSection } from './CatalogSection';

export function VehicleChapter({ state }: { state: GameState }) {
  return (
    <div className="hb-chapter" data-testid="handbook-vehicles">
      <SelectSection state={state} />
      <ModeSection />
      <CouplingSection state={state} />
      <ShuntingSection />
      <ServiceSection />
      <CatalogSection />
      <KeyboardSection />
    </div>
  );
}
