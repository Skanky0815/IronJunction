import { mirror, path, text, type Pen } from './drawing';

const rim = 'M12 75H108V134Q108 182 60 190Q12 182 12 134Z';
const field = 'M18 81H102V134Q102 177 60 184Q18 177 18 134Z';
const band =
  'M4 195L16 193V186H43Q60 194 77 186H104V193L116 195V218L95 215V210H25V215L4 218Z';
const base = 'M25 63H95V75H25Z';
const cross = 'M57 4H63V8H67V13H63V18H57V13H53V8H57Z';
const arch = 'M25 64C-5 34 21 15 37 29C47 17 53 24 60 24';
const lining =
  'M25 64C-5 34 21 15 37 29C47 17 53 24 60 24C67 24 73 17 83 29C99 15 125 34 95 64Z';
const rib = 'M38 27Q26 38 41 63';

export function bavarianGold(c: Pen) {
  c.fill(new Path2D(rim + field), 'evenodd');
  for (const shape of [band, base, cross]) path(c, shape);
  mirror(c, (ctx) => {
    path(ctx, arch, 6);
    path(ctx, rib, 5);
  });
  path(c, 'M60 18V63', 6);
}

export function bavarianWhite(c: Pen) {
  path(c, field);
}

export function bavarianBlue(c: Pen) {
  path(c, lining);
  c.save();
  c.clip(new Path2D(field));
  c.transform(17, 9, 5, 21, 18, 81);
  for (let i = -3; i <= 6; i++)
    for (let j = -4; j <= 7; j++) if ((i + j) % 2 === 0) c.fillRect(i, j, 1, 1);
  c.restore();
}

export function bavarianInk(c: Pen) {
  for (const shape of [rim, field, band, base, cross]) path(c, shape, 1.4);
  mirror(c, (ctx) => {
    path(ctx, 'M23 63C-9 31 19 13 36 25C46 14 54 20 57 20', 1.8);
    path(
      ctx,
      'M30 63C8 36 21 25 33 31Q25 43 38 63M44 63Q25 20 57 27L58 63',
      1.5,
    );
    path(ctx, 'M16 193V210H25L16 214M29 63V75M34 63V75M45 63V75', 1.3);
  });
  text(c, 'K.Bay.Sts.B.', 60, 204, 18, 83);
}
