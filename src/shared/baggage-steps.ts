export const PW3_ENTRY_X = [-5.7, 4.7];
export const PW4_ENTRY_X = 8.15;

export function baggageStep(key: string | undefined, end: number, side = end) {
  switch (key) {
    case 'pw4':
    case 'sax241b':
    case 'sax241a':
    case 'pw4u':
    case 'post4u':
      return bogieStep(end, side);
    case 'mffepw3':
    case 'pw3':
      return {
        x: PW3_ENTRY_X[end < 0 ? 0 : 1] + 0.28,
        y: side * 1.64,
        z: 0.945,
        style: end < 0 ? ('pw3-rear' as const) : ('pw3-front' as const),
      };
    case 'pwg':
    case 'pw':
      return end < 0
        ? { x: -2.82, y: side * 1.6, z: 0.72, style: 'pw-entry' as const }
        : null;
    case 'post':
    case 'pwpost':
      return end < 0
        ? { x: -4.92, y: side * 1.55, z: 0.99, style: 'pwpost-cab' as const }
        : null;
    default:
      return null;
  }
}
export type BaggageRide = NonNullable<ReturnType<typeof baggageStep>>['style'];

function bogieStep(end: number, side: number) {
  return {
    x: end * PW4_ENTRY_X,
    y: side * 1.225,
    z: 0.705,
    style: 'pw4-entry' as const,
  };
}
