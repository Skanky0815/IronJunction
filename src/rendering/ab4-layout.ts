import { ccColor, ccDimensions, CC_VARIANTS } from './cc-spec';

export function ab4Cells() {
  const spec = ccDimensions('ab4'),
    start = -spec.halfBody + 0.275,
    width = 16.29 + spec.extension * 2 - 0.55,
    unit = width / 8.35;
  let edge = start;
  return CC_VARIANTS.ab4.classes.map((klass, index) => {
    const abort = [1, 4, 7].includes(index),
      span = unit * (abort ? 0.45 : 1),
      cell = {
        start: edge,
        width: span,
        x: edge + span / 2,
        class: klass,
        color: ccColor(klass),
        index,
        abort,
        separators: false,
        windowLeft: true,
        windowRight: true,
      };
    edge += span;
    return cell;
  });
}
