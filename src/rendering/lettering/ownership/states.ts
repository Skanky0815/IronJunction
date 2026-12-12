import { crown } from './crown';
import { enamel, path, text, type Pen } from './drawing';

const bavarianShield = 'M19 66H101V119Q101 152 60 158Q19 152 19 119Z';
const badenShield =
  'M31 78Q60 85 89 78C78 103 113 118 105 145Q100 163 65 164L60 170L55 164Q20 163 15 145C7 118 42 103 31 78Z';

export function bavarianWhite(c: Pen) {
  enamel(c, 184);
}

export function bavarianBlue(c: Pen) {
  c.save();
  c.clip(new Path2D(bavarianShield));
  c.translate(60, 112);
  c.transform(1, 0, 0.44, 1, 0, 0);
  for (let y = -60; y <= 60; y += 30)
    for (let x = -80; x <= 80; x += 20)
      path(c, `M${x} ${y - 15}l10 15 -10 15 -10 -15Z`);
  c.restore();
}

export function bavarianInk(c: Pen) {
  enamel(c, 184, true);
  crown(c, 6, 104);
  path(c, bavarianShield, 2.8);
  text(c, 'K.Bay.Sts.B.', 60, 176, 16, 96);
}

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
