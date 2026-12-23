import type { Box } from './modular/assembly';

export function sideBoards(
  deck: Box,
  inner: number,
  start = deck.from.x,
  end = deck.from.x + deck.size.x,
) {
  const { from, size } = deck;
  const front = from.x + size.x;
  const strip = (x: number, y: number, length: number, width: number) => ({
    ...deck,
    from: { ...from, x, y },
    size: { ...size, x: length, y: width },
  });
  return [
    ...(start > from.x ? [strip(from.x, from.y, start - from.x, size.y)] : []),
    strip(start, from.y, end - start, -from.y - inner),
    strip(start, inner, end - start, from.y + size.y - inner),
    ...(front > end ? [strip(end, from.y, front - end, size.y)] : []),
  ];
}
