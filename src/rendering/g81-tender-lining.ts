import { point } from './modular/assembly';
import { stripePanel, finePanel } from './prussian-stripe';
import { tube } from './platform-primitives';
import { G81 } from './g81-spec';
const LOW = 1.35,
  HIGH = 2.34;
export const G81_TENDER_PANEL = {
  from: -6.29,
  to: -4.89,
  low: LOW,
  high: HIGH,
};
export const G81_TENDER_PANEL_CENTER = {
  x: (G81_TENDER_PANEL.from + G81_TENDER_PANEL.to) / 2,
  z: (LOW + HIGH) / 2,
};
export const fullTenderPanel = {
  from: G81.tenderTankRear + 0.11,
  to: -3.28,
  low: LOW,
  high: HIGH,
};
export function g81TenderLining(
  layout: 'single' | 'triple' = 'triple',
  project?: (p: ReturnType<typeof point>) => ReturnType<typeof point>,
) {
  if (layout === 'single')
    return [-1, 1].flatMap((side) =>
      stripePanel(
        fullTenderPanel.from,
        fullTenderPanel.to,
        side * 1.319,
        LOW,
        HIGH,
        project,
      ),
    );
  return [-1, 1].flatMap((side) => [
    ...[
      [fullTenderPanel.from, -6.41],
      [G81_TENDER_PANEL.from, G81_TENDER_PANEL.to],
      [-4.77, fullTenderPanel.to],
    ].flatMap(([a, b]) => stripePanel(a, b, side * 1.319, LOW, HIGH, project)),
  ]);
}
export const G81_CAB_LINING_LOW = G81.cabFloorZ + 0.07;
export function g81CabLining(
  low = G81_CAB_LINING_LOW,
  start = -2.2,
  fine = false,
) {
  return [-1, 1].flatMap((side) =>
    (fine ? finePanel : stripePanel)(start, -0.29, side * 1.319, low, 2.37),
  );
}
export function panel(a: number, b: number, y: number, lo: number, hi: number) {
  return [0, 0.035].flatMap((d) =>
    closedLine(
      [
        [a + d, lo + d],
        [b - d, lo + d],
        [b - d, hi - d],
        [a + d, hi - d],
      ],
      y,
    ),
  );
}
function closedLine(profile: number[][], y: number) {
  return profile.map(([x, z], i) => {
    const [nx, nz] = profile[(i + 1) % profile.length];
    return tube(point(x, y, z), point(nx, y, nz), 0.007, G81.lining);
  });
}
