import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { railways } from '../../shared/railways';
import { t18Models, t18Numbers } from '../../shared/t18-geometry';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
function build() {
  const fleet = (['preussen', 'wuerttemberg'] as const).map(
    (administration) => ({
      ...locomotiveVehicle(
        locomotiveClass(t18Models[administration])!,
        't18-' + administration,
        t18Numbers[administration],
      ),

      owner: railways[administration],
    }),
  );
  return locoComparison('T 18', fleet, 42, 19.8, 17.2);
}
export const level: TestLevel = {
  id: 't18-vergleich',
  title: { name: 'T 18 · Preußen und Württemberg', kind: '8404 · 1123' },
  build,
};
