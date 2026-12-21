import type { Farmland } from './scenery';

type Post = [number, number];
type Strip = [number, number, number, number];

function verge(posts: Post[], i: number, half: number) {
  const [x, y] = posts[i];
  const [a, b] = posts[Math.max(0, i - 1)];
  const [c, d] = posts[Math.min(i + 1, posts.length - 1)];
  const angle = Math.atan2(d - b, c - a);
  const dx = half * Math.sin(angle),
    dy = half * Math.cos(angle);
  return [x - dx, y + dy, x + dx, y - dy];
}

export function countryLane(
  width: number,
  ...posts: Post[]
): Farmland['drives'] {
  const edges = posts.map((_, i) => verge(posts, i, width / 2));
  return edges
    .slice(1)
    .map(([a, b, c, d], i) => [[...edges[i], c, d, a, b], 0.014]);
}

export function strips([x, y, w, h]: Strip, widths: number[]) {
  const total = widths.reduce((sum, n) => sum + n, 0);
  let edge = x;
  return widths.map((n, i) => {
    const a = edge;
    edge += (w * n) / total;
    const bend = (j: number) => Math.sin(j * 1.7 + x) * Math.min(7, w / 12);
    return [
      a + 3,
      y + 3 + 2 * Math.cos(i),
      edge - 3,
      y + 2,
      edge - 3 + bend(i + 1),
      y + h - 4,
      a + 3 + bend(i),
      y + h - 5 + 2 * Math.sin(i),
    ];
  });
}
