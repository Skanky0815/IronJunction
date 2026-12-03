import type { GameState } from '../../shared/types';
import { CashbookSection } from './CashbookSection';
import { CouplingSection, ModeSection, SelectSection } from './VehicleBasics';
import {
  CargoSection,
  KeyboardSection,
  ServiceSection,
} from './VehicleService';

export function VehicleChapter({ state }: { state: GameState }) {
  return (
    <div className="hb-chapter" data-testid="handbook-vehicles">
      <SelectSection state={state} />
      <ModeSection />
      <CouplingSection state={state} />
      <ServiceSection />
      <CargoSection />
      <CashbookSection />
      <KeyboardSection />
    </div>
  );
}
