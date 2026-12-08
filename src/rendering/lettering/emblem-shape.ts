type Path = Pick<
  CanvasRenderingContext2D,
  'moveTo' | 'lineTo' | 'ellipse' | 'arc' | 'closePath'
>;

export const EMBLEM_WING = [
  [-6, -10],
  [-36, -26],
  [-40, -12],
  [-36, 0],
  [-32, 12],
  [-8, 8],
];
export const EMBLEM_TAIL = [
  [-9, 18],
  [9, 18],
  [13, 34],
  [-13, 34],
];

function outline(path: Path, points: number[][], side = 1) {
  points.forEach(([x, y], i) =>
    i ? path.lineTo(side * x, y) : path.moveTo(side * x, y),
  );
  path.closePath();
}

export const EMBLEM_SHAPES: ((path: Path) => void)[] = [
  (path) => outline(path, EMBLEM_WING, -1),
  (path) => outline(path, EMBLEM_WING),
  (path) => path.ellipse(0, 4, 8, 17, 0, 0, Math.PI * 2),
  (path) => path.arc(0, -19, 6, 0, Math.PI * 2),
  (path) => outline(path, EMBLEM_TAIL),
];
