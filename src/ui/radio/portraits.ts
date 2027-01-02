import grete from '../../rendering/assets/portraits/grete-aalbers.webp';
import hein from '../../rendering/assets/portraits/hein-timm.webp';
import lotte from '../../rendering/assets/portraits/lotte-wiese.webp';
import bruno from '../../rendering/assets/portraits/bruno-fast.webp';
import johann from '../../rendering/assets/portraits/johann-bahr.webp';
import minna from '../../rendering/assets/portraits/minna-seidel.webp';
import type { CharacterId } from '../../shared/characters';
import fritzKroll from '../../rendering/assets/portraits/fritz-kroll.webp';
import ida from '../../rendering/assets/portraits/ida-lenz.webp';
import hannes from '../../rendering/assets/portraits/hannes-brink.webp';
import otto from '../../rendering/assets/portraits/otto-krueger.webp';
import karl from '../../rendering/assets/portraits/karl-wendt.webp';
import max from '../../rendering/assets/portraits/max-hoffmann.webp';
import ernst from '../../rendering/assets/portraits/ernst-vogel.webp';
import richard from '../../rendering/assets/portraits/richard-busch.webp';
import wilhelm from '../../rendering/assets/portraits/wilhelm-becker.webp';
import august from '../../rendering/assets/portraits/august-reuter.webp';
import fritz from '../../rendering/assets/portraits/fritz-mertens.webp';
import willi from '../../rendering/assets/portraits/willi-boettcher.webp';
import emil from '../../rendering/assets/portraits/emil-kroll.webp';
import paul from '../../rendering/assets/portraits/paul-ebert.webp';
import frieda from '../../rendering/assets/portraits/frieda-noack.webp';
import maenne from '../../rendering/assets/portraits/maenne-schulze.webp';
import friedrich from '../../rendering/assets/portraits/friedrich-lehmann.webp';
import leopold from '../../rendering/assets/portraits/leopold-brenner.webp';
import martha from '../../rendering/assets/portraits/martha-riedel.webp';
import konrad from '../../rendering/assets/portraits/konrad-bergmann.webp';
import walter from '../../rendering/assets/portraits/walter-neumann.webp';
import gertrud from '../../rendering/assets/portraits/gertrud-albrecht.webp';
import hermann from '../../rendering/assets/portraits/hermann-seifert.webp';
import gustav from '../../rendering/assets/portraits/gustav-martens.webp';
import albrecht from '../../rendering/assets/portraits/albrecht-von-hagen.webp';

const PORTRAITS: Record<CharacterId, string> = {
  'grete-aalbers': grete,
  'hein-timm': hein,
  'lotte-wiese': lotte,
  'bruno-fast': bruno,
  'johann-bahr': johann,
  'minna-seidel': minna,
  'fritz-kroll': fritzKroll,
  'ida-lenz': ida,
  'hannes-brink': hannes,
  'otto-krueger': otto,
  'karl-wendt': karl,
  'max-hoffmann': max,
  'ernst-vogel': ernst,
  'richard-busch': richard,
  'wilhelm-becker': wilhelm,
  'august-reuter': august,
  'fritz-mertens': fritz,
  'willi-boettcher': willi,
  'emil-kroll': emil,
  'paul-ebert': paul,
  'frieda-noack': frieda,
  'maenne-schulze': maenne,
  'friedrich-lehmann': friedrich,
  'leopold-brenner': leopold,
  'martha-riedel': martha,
  'konrad-bergmann': konrad,
  'walter-neumann': walter,
  'gertrud-albrecht': gertrud,
  'hermann-seifert': hermann,
  'gustav-martens': gustav,
  'albrecht-von-hagen': albrecht,
};

export const portraitOf = (id: CharacterId | undefined) =>
  id ? PORTRAITS[id] : undefined;
