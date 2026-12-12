import { dot, mirror, path, type Pen } from './drawing';

export function postField(c: Pen) {
  path(c, 'M2 2H118V96Q118 124 60 151Q2 124 2 96Z');
}

function wing(c: Pen) {
  path(
    c,
    'M55 52Q42 47 39 34L22 40L28 42L11 50L22 51L6 66L19 61L5 92Q14 88 28 62L10 106Q19 103 36 66L24 110Q33 106 43 70L39 98L50 83Z',
  );
  path(c, 'M45 43Q38 32 28 35L18 37L24 32L14 34Q30 25 43 32Q53 37 45 43Z');
  path(c, 'M55 85L38 102L30 99M38 102L30 106M38 102L36 110', 4);
  path(
    c,
    'M59 86Q60 112 46 109L49 115Q38 114 38 122Q46 118 52 122L46 130L57 125L60 138L62 89Z',
  );
}

function crown(c: Pen) {
  path(
    c,
    'M51 30L47 20L52 17L56 20L60 14L64 20L68 17L73 20L69 30ZM60 10V17M56 12H64',
    3,
  );
  path(c, 'M49 24L54 21L60 26L66 21L71 24L69 30H51Z');
  path(c, 'M49 19Q42 19 39 26M71 19Q78 19 81 26', 2.4);
}

function detail(c: Pen) {
  path(
    c,
    'M24 46Q39 37 48 57M29 52L38 47M37 55L42 52M42 59L46 57M51 91L43 97M52 119L58 112',
    2.3,
  );
  dot(c, 38, 43, 2.4);
}

export function postInk(c: Pen) {
  mirror(c, wing);
  crown(c);
  path(
    c,
    'M53 56Q61 41 48 44L43 47Q42 37 51 37L55 33L71 35L65 40L72 49L79 59L72 88L60 102L46 86L41 58Z',
  );
  path(c, 'M44 50Q50 52 54 46', 2.8);
  c.save();
  c.globalCompositeOperation = 'destination-out';
  mirror(c, detail);
  dot(c, 54, 38, 2);
  path(
    c,
    'M46 59H74V77Q74 86 60 91Q46 86 46 77ZM53 78L60 64L67 78L60 74V83',
    3,
  );
  c.restore();
}
