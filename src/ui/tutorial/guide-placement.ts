type Box = { left: number; top: number; right: number; bottom: number };
type Size = { width: number; height: number };

const GAP = 10;
const INSET = 8;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

function horizontalCandidates(anchor: Box, bounds: Box, size: Size) {
  const y = (anchor.top + anchor.bottom - size.height) / 2;
  return [
    {
      room: anchor.left - bounds.left - size.width,
      x: anchor.left - GAP - size.width,
      y,
    },
    {
      room: bounds.right - anchor.right - size.width,
      x: anchor.right + GAP,
      y,
    },
  ];
}

function guideCandidates(anchor: Box, bounds: Box, size: Size) {
  const x = (anchor.left + anchor.right - size.width) / 2;
  const vertical = [
    {
      room: bounds.bottom - anchor.bottom - size.height,
      x,
      y: anchor.bottom + GAP,
    },
    {
      room: anchor.top - bounds.top - size.height,
      x,
      y: anchor.top - GAP - size.height,
    },
  ];
  const horizontal = horizontalCandidates(anchor, bounds, size);
  const outsideHorizontally =
    anchor.left >= bounds.right || anchor.right <= bounds.left;
  return outsideHorizontally
    ? [...horizontal, ...vertical]
    : [...vertical, ...horizontal];
}

export function guidePlacement(anchor: Box, bounds: Box, size: Size) {
  const candidates = guideCandidates(anchor, bounds, size);
  const placement =
    candidates.find((candidate) => candidate.room >= GAP + INSET) ??
    candidates.reduce((best, candidate) =>
      candidate.room > best.room ? candidate : best,
    );
  return {
    left: clamp(
      placement.x,
      bounds.left + INSET,
      bounds.right - size.width - INSET,
    ),
    top: clamp(
      placement.y,
      bounds.top + INSET,
      bounds.bottom - size.height - INSET,
    ),
  };
}
