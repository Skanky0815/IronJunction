import { dot, mirror, path, type Pen } from './drawing';

function ring(c: Pen, radius: number, width: number) {
  c.beginPath();
  c.arc(60, 60, radius, 0, 2 * Math.PI);
  c.lineWidth = width;
  c.stroke();
}

function wing(c: Pen) {
  path(
    c,
    'M55 44Q43 40 47 28Q51 25 46 22L44 18Q44 21 32 19Q33 24 40 24Q35 28 27 30Q31 34 39 29Q31 38 22 42Q28 46 36 39Q27 52 18 61Q25 62 34 52Q26 67 21 74Q29 74 40 57Q35 70 30 78Q41 75 47 55Q46 60 43 67Q49 66 53 53L57 49Z',
  );
  path(
    c,
    'M43 24Q35 28 32 35T24 41M42 35Q34 42 32 50T24 55M51 31Q49 33 49 30Q52 28 50 25Q48 23 51 21Q54 18 50 18M39 23Q29 28 29 24',
    1.25,
  );
  path(
    c,
    'M54 60L45 69L48 69L40 76Q35 74 36 78Q39 81 43 79L51 72L51 74L58 65Z',
  );
  path(
    c,
    'M59 66Q58 84 51 79Q47 77 48 82Q49 80 53 83L53 81Q58 82 59 79Q58 86 49 85Q43 84 46 90Q46 86 52 88Q50 93 55 92Q52 89 58 86L60 94L61 66Z',
  );
}

function head(c: Pen) {
  path(
    c,
    'M54 43Q60 35 58 28Q56 24 53 27Q52 23 57 22L58 21L67 23L64 25L67 28L64 28Q63 34 70 35L65 35L69 40L65 39L67 45L61 65L60 70L56 61Z',
  );
  path(
    c,
    'M58 29Q56 27 54 28T52 27M57 31Q60 30 60 27M56 34Q54 36 52 34T50 35M65 36Q72 39 70 34',
    1.25,
  );
  path(
    c,
    'M57 20L55 17Q55 14 60 16Q65 14 65 17L63 20ZM60 18V12M58.7 13H61.3',
    1.1,
  );
  path(c, 'M56 18L58 17L60 19L62 17L64 18L63 20H57Z');
}

function engraving(c: Pen) {
  path(
    c,
    'M53 45Q40 41 43 25Q45 22 46 26T43 27Q39 24 40 28T43 28M42 28L36 31M42 32L32 40M42 36L29 53M44 39L31 62M46 41L36 68M49 43L46 55M52 45L50 51',
    1,
  );
  path(
    c,
    'M42 33L40 37L43 36L41 40L45 39L44 43L48 42L47 46L51 44L51 48L54 46M55 42L57 53L59 61M54 65L51 70',
    0.85,
  );
  path(
    c,
    'M38 27L34 29M35 37L29 41M33 46L23 58M34 55L25 71M41 57L34 73M39 22L36 21',
    0.65,
  );
}

function cut(c: Pen) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  mirror(c, engraving);
  dot(c, 58.8, 23.5, 0.95);
  path(
    c,
    'M56 22L61 24L63 24M60 26Q62 30 58 36M62 28Q62 35 65 37M60 35L59 39M61 38L62 41M58 40L59 42M60 54L61 56L62 54',
    0.95,
  );
  path(
    c,
    'M57 46Q56 43 62 43Q66 44 61 48L64 51M61 44L59 51Q56 53 57 50M58 47H61',
    1.1,
  );
  path(c, 'M34 54L39 73M78 74L85 78M81 79L85 74', 0.9);
  c.restore();
}

function regalia(c: Pen) {
  path(c, 'M32 50L41 82M85 74L87 69M85 70L89 71', 2);
  path(
    c,
    'M32 45L33 48L36 47L35 50L37 52L34 52L34 55L31 53L28 54L29 51L27 49L30 49Z',
  );
  dot(c, 82, 76, 4.7);
  for (const x of [23, 97]) for (const y of [32, 88]) dot(c, x, y, 2.2);
}

function legend(c: Pen) {
  c.font = '900 15px Arial, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  for (const [i, letter] of [...'KPEV'].entries()) {
    c.save();
    c.translate(60, 60);
    c.rotate((1.5 - i) * 0.292 + 0.058);
    c.fillText(letter, 0, 51, 9);
    c.rotate(-0.141);
    c.fillRect(-1.3, 48.3, 2.6, 2.7);
    c.restore();
  }
}

export function imperialBrass(c: Pen) {
  ring(c, 56.6, 5.5);
  mirror(c, wing);
  head(c);
  cut(c);
  path(c, 'M49 42H71V55Q71 65 60 69Q49 65 49 55Z');
  c.save();
  c.globalCompositeOperation = 'destination-out';
  path(c, 'M52 45H68V55Q68 62 60 66Q52 62 52 55Z', 2);
  c.restore();
  for (const x of [23, 97]) for (const y of [32, 88]) dot(c, x, y, 2.2);
}
export function locoBrass(c: Pen) {
  ring(c, 56.6, 5.5);
  mirror(c, wing);
  head(c);
  regalia(c);
  cut(c);
  legend(c);
}

export function locoLight(c: Pen) {
  ring(c, 54.4, 0.85);
  path(
    c,
    'M4 54A56.3 56.3 0 0 1 98 18M57 20H63M54 25L57 23M57 44L62 43M31 52L33 52M80 74L83 73',
    1,
  );
  mirror(c, (p) => {
    path(
      p,
      'M34 20L42 21M29 30L36 28M25 42L32 39M21 60L29 53M23 73L32 62M33 76L39 67M43 28Q42 40 54 44M41 77L48 72M48 86Q57 88 59 82',
      1.1,
    );
    for (const y of [32, 88]) dot(p, 22.5, y - 0.6, 1);
  });
}
