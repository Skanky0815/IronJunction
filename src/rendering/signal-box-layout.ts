export const SIGNAL_BOX_VARIANTS = {
  bridge: 'Reiterstellwerk · Westhafen Ost',
  standard: 'Bahnhofstellwerk · groß',
  compact: 'Bahnhofstellwerk · kompakt',
  telegraph: 'Bahnhofstellwerk mit Telegrafenanschluss',
  body: 'Modul · Backstein und Fachwerk',
  roof: 'Modul · Ziegel-Walmdach',
  stairs: 'Modul · Außentreppe mit Podest',
};
export type SignalBoxVariant = keyof typeof SIGNAL_BOX_VARIANTS;

export function signalBoxLayout(variant: SignalBoxVariant) {
  const bridge = variant === 'bridge';
  const width = bridge ? 27.6 : variant === 'compact' ? 6.4 : 8.4;
  return {
    bridge,
    width,
    depth: 4.6,
    floor: 3,
    eave: 5.8,
    upperWidth: width + 0.4,
    upperDepth: 4.9,
    bays: bridge ? 12 : variant === 'compact' ? 3 : 4,
  };
}
export type SignalBoxLayout = ReturnType<typeof signalBoxLayout>;

export function signalBoxRoofLayout(d: SignalBoxLayout) {
  return {
    halfLength: d.upperWidth / 2 + 0.35,
    halfDepth: d.upperDepth / 2 + 0.35,
    eave: d.eave,
    rise: 1.8,
    hip: true,
    hipRun: 1.25,
    yaw: 0,
  };
}
