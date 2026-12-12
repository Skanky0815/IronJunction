import { dot, enamel, mirror, path, text, type Pen } from './drawing';

function wing(c: Pen) {
  path(
    c,
    'M57 46Q44 42 39 28Q31 25 27 19L29 27L17 23Q16 31 26 36Q16 35 12 31Q15 43 29 44Q17 45 12 41Q20 54 34 49Q30 56 18 55Q29 62 39 53L32 62Q43 60 47 53L55 58Z',
  );
  path(c, 'M37 32Q28 21 21 18Q38 18 43 31L49 36L40 35Z');
  path(
    c,
    'M35 26Q25 23 25 15Q30 20 38 20L34 12Q42 16 42 25L47 22Q47 31 40 31Z',
  );
  c.save();
  c.globalCompositeOperation = 'destination-out';
  path(
    c,
    'M20 24Q22 32 34 36L26 30L22 24ZM14 32Q19 40 35 42Q22 38 14 32ZM15 42Q21 49 37 46Q21 46 15 42ZM19 54Q31 54 40 48Q32 56 19 54ZM27 17Q32 25 39 27L34 25Z',
  );
  path(c, 'M40 33Q41 38 47 41M32 29L29 24M35 32L35 28M42 52L35 57', 1.25);
  c.restore();
  path(c, 'M54 57L44 65L40 63L36 68L32 65M39 66L41 70M38 66L34 70', 2.8);
}

function tail(c: Pen) {
  path(
    c,
    'M57 57Q59 67 52 72L43 72Q43 80 51 77L46 84Q53 86 57 77L54 88L60 93L60 57Z',
  );
  path(c, 'M56 60Q48 69 44 66L48 71Q55 71 59 64Z');
}

function head(c: Pen) {
  path(
    c,
    'M58 44Q61 35 55 31L48 31L45 35Q43 27 50 26L52 22L67 24L72 22L68 29L73 29L68 34L70 40L68 46Z',
  );
  path(
    c,
    'M52 20L48 13Q47 8 53 10L57 11L62 10Q68 9 66 14L63 20ZM57 6V12M54 7H60',
    1.7,
  );
  path(c, 'M51 15L54 16L57 11L60 16L65 14L63 19L52 19Z');
  dot(c, 57, 10, 1.9);
  path(c, 'M47 35Q53 38 56 33', 1.8);
}

function ornaments(c: Pen) {
  path(c, 'M36 72L22 46M21 46L17 45M21 46L22 41M21 44L18 39', 2);
  dot(c, 86, 64, 5.3);
  path(c, 'M86 61V53M82 56H90', 1.8);
  c.save();
  c.globalCompositeOperation = 'destination-out';
  dot(c, 54, 26.5, 1.3);
  path(
    c,
    'M51 47Q37 42 34 33M56 31L62 29M60 71V85M47 61L51 58M73 61L69 58M69 47Q83 42 86 33M86 60V67M82 63H90',
    1.4,
  );
  text(c, 'FR', 60, 56, 11, 14);
  c.restore();
}

export function prussianInk(c: Pen) {
  enamel(c, 100, true);
  eagle(c);
  inscriptions(c);
}

export function eagle(c: Pen) {
  mirror(c, wing);
  mirror(c, tail);
  head(c);
  path(c, 'M51 42Q60 36 69 42Q74 58 60 69Q46 58 51 42Z');
  ornaments(c);
}

function inscriptions(c: Pen) {
  text(c, 'K.P.', 23, 91, 19, 32);
  text(c, 'E.V.', 97, 91, 19, 32);
  for (const x of [7, 113]) for (const y of [8, 92]) dot(c, x, y, 1.15);
}
