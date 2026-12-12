import { crown } from './crown';
import { path, text, type Pen } from './drawing';
import { eagle } from './prussia';

const shield = 'M13 44Q60 36 107 44L104 97Q103 123 60 136Q17 123 16 97Z';
const ribbon = 'M3 121Q60 153 117 121L113 145Q60 174 7 145Z';

export function coachField(c: Pen) {
  path(c, shield);
  path(c, ribbon);
}

export function coachGold(c: Pen) {
  crown(c, 1, 77);
  path(c, shield, 5);
  path(c, ribbon, 4);
  path(c, 'M7 55Q1 65 9 82L14 103M113 55Q119 65 111 82L106 103', 3);
}

export function coachInk(c: Pen) {
  path(c, shield, 1.8);
  path(c, ribbon, 1.8);
  c.save();
  c.translate(10.2, 42);
  c.scale(0.83, 0.9);
  eagle(c);
  c.restore();
  for (const [i, label] of ['K.', 'P.', 'E.', 'V.'].entries()) {
    const offset = (i - 1.5) * 24;
    c.save();
    c.translate(60 + offset, 153 - (offset * offset) / 195);
    c.rotate(-offset / 100);
    text(c, label, 0, 0, 17, 20);
    c.restore();
  }
}
