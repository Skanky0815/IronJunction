import type { CharacterId } from '../../shared/characters';
import otto from '../../rendering/assets/portraits/otto-krueger.webp';
import fritz from '../../rendering/assets/portraits/fritz-mertens.webp';
import willi from '../../rendering/assets/portraits/willi-boettcher.webp';
import emil from '../../rendering/assets/portraits/emil-kroll.webp';
import paul from '../../rendering/assets/portraits/paul-ebert.webp';
import maenne from '../../rendering/assets/portraits/maenne-schulze.webp';
import friedrich from '../../rendering/assets/portraits/friedrich-lehmann.webp';
import gustav from '../../rendering/assets/portraits/gustav-martens.webp';
import albrecht from '../../rendering/assets/portraits/albrecht-von-hagen.webp';

const PORTRAITS: Partial<Record<CharacterId, string>> = {
  'otto-krueger': otto,
  'fritz-mertens': fritz,
  'willi-boettcher': willi,
  'emil-kroll': emil,
  'paul-ebert': paul,
  'maenne-schulze': maenne,
  'friedrich-lehmann': friedrich,
  'gustav-martens': gustav,
  'albrecht-von-hagen': albrecht,
};

export const portraitOf = (id: CharacterId | undefined) =>
  id ? PORTRAITS[id] : undefined;
