export const WIRE_RULES = {
  outdoorSwitchLength: 100,
  outdoorSignalLength: 200,
  bundlePitch: 0.05,
  guideSpacing: 12,
} as const;

export function outdoorTensionerRequired(
  kind: 'switch' | 'signal',
  length: number,
) {
  return (
    length >=
    (kind === 'switch'
      ? WIRE_RULES.outdoorSwitchLength
      : WIRE_RULES.outdoorSignalLength)
  );
}
