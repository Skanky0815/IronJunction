import { crown } from './crown';
import { path, text, type Pen } from './drawing';

const badenShield =
  'M31 78Q60 85 89 78C78 103 113 118 105 145Q100 163 65 164L60 170L55 164Q20 163 15 145C7 118 42 103 31 78Z';

export function saxonInk(c: Pen) {
  crown(c, 2, 114);
  text(c, 'K. Sächs.', 60, 99, 26, 106);
  text(c, 'Sts. E. B.', 60, 126, 26, 106);
}

export function badenGold(c: Pen) {
  path(c, badenShield);
  crown(c, 3, 102);
  path(c, 'M17 76Q60 91 103 76L109 64L95 70Q60 75 25 70L11 64Z');
}

export function badenRed(c: Pen) {
  c.save();
  c.clip(new Path2D(badenShield));
  path(c, 'M16 59L120 163L120 198L14 92Z');
  c.restore();
}

export function badenInk(c: Pen) {
  path(c, badenShield, 2.3);
  path(c, 'M17 76Q60 91 103 76L109 64L95 70Q60 75 25 70L11 64Z', 2);
  text(c, 'BADEN', 60, 80, 9, 38);
  path(
    c,
    'M26 48C-1 24 24 9 40 20C45 14 54 16 60 20C66 16 75 14 80 20C96 9 121 24 94 48M34 46Q17 18 42 21M86 46Q103 18 78 21M47 44Q36 17 58 20M73 44Q84 17 62 20',
    1.6,
  );
  path(c, 'M60 3V14M56 6H64M28 54Q60 48 92 54L90 60Q60 55 30 60Z', 1.8);
}
