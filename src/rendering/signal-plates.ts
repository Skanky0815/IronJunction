import type { LegendText } from './lettering/lettering';

export const plateLegend = (id: string, fill: number): LegendText => ({
  text: id,
  size: 24,
  fill,
  anchor: [0.5, 0.5],
});
