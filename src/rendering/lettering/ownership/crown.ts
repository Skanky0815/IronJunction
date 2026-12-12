import { dot, mirror, path, type Pen } from './drawing';

function arch(c: Pen) {
  path(
    c,
    'M20 53C15 41 2 38 6 25C10 13 24 16 32 21M28 52C13 30 25 10 46 21M44 51C30 29 43 12 58 20',
    3,
  );
  path(
    c,
    'M23 49C20 37 6 35 11 25Q15 19 24 24M34 48Q16 17 42 23M49 48Q34 17 57 23',
    1.5,
  );
  for (const [x, y] of [
    [6, 29],
    [7, 22],
    [12, 17],
    [19, 16],
    [25, 18],
    [31, 17],
    [37, 16],
    [44, 18],
    [50, 15],
    [56, 16],
  ])
    dot(c, x, y, 1.8);
  path(
    c,
    'M21 51L14 38L23 43L25 36L32 44L38 38L43 45L51 36L55 43L60 34L60 52Z',
  );
}

export function crown(c: Pen, y: number, width: number) {
  c.save();
  c.translate(60 - width / 2, y);
  c.scale(width / 120, width / 120);
  mirror(c, arch);
  path(c, 'M60 18V36M60 2V11M56 5H64', 2.6);
  dot(c, 60, 13, 5.3);
  path(
    c,
    'M20 51Q60 44 100 51L97 62Q60 56 23 62ZM24 63Q60 60 96 63Q60 70 24 63Z',
  );
  c.globalCompositeOperation = 'destination-out';
  path(c, 'M22 51Q60 45 98 51M24 60Q60 54 96 60', 1.7);
  for (let x = 28; x <= 92; x += 8) dot(c, x, 52.5 + (x - 60) ** 2 / 420, 2.2);
  c.restore();
}
