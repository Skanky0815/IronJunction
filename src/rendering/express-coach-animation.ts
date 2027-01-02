import { attachBadVan, badParcels } from './bad-van-motion';
import { isBayCoach } from '../shared/bay-express';
import {
  expressStudyParts,
  expressStudyVisible,
} from './express-coach-attachments';
import type { ExpressStudy } from './express-coach-attachments';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { ExpressModel } from './express-coach-spec';
import type { ExpressMotion } from './express-coach-motion';
import { expressIsDoor } from './express-coach-motion';
import { placedExpressCoach, placedExpressDoors } from './express-coach-model';
import { coachLayer } from './compartment-coach-paint';
import { paintExpressLayer } from './express-coach-paint';
import { pwPostPalette } from './pwpost-drawing';
import { expressLettering } from './express-coach-lettering';
import { gpuActive } from './gpu/gpu-routing';
type Entry = {
  drawing: ModelLayer;
  palette: MaterialPalette;
  variant: ExpressModel;
  angle: number;
  sideView: boolean;
  bogies: number[];
  gpu: boolean;
  key: string;
  study: ExpressStudy;
  articulated: boolean;
  van?: ReturnType<typeof attachBadVan>;
};
const entries = new WeakMap<Container, Entry>();
export function createAnimatedExpress(
  variant: ExpressModel,
  materials: MaterialPalette,
  angle = 0,
  sideView = false,
  bogies = [0, 0],
  study: ExpressStudy = 'none',
  articulated = false,
  vehicleNumber?: string,
) {
  const object = new Container({ label: `vehicle:express:${variant}` });
  const drawing = new ModelLayer({ label: 'express-moving-doors' });
  const e: Entry = {
    drawing,
    palette: expressPalette(materials, variant),
    variant,
    angle,
    sideView,
    bogies,
    gpu: gpuActive() && !sideView,
    key: '',
    study,
    articulated,
  };
  addStaticBody(object, e);
  object.addChild(drawing);
  entries.set(object, e);
  finishExpress(object, e, vehicleNumber);
  return object;
}
export function updateExpressMotion(object: Container, motion: ExpressMotion) {
  const e = entries.get(object);
  if (!e) return false;
  const door = Math.round(Math.max(0, Math.min(1, motion.door)) * 80) / 80;
  const key = `${door}/${door ? motion.side : 0}/${e.van && motion.loaded}`;
  if (key === e.key) return false;
  const parts = e.gpu
    ? placedExpressDoors(e.variant, e.angle, door, motion.side)
    : studyParts(e, door, motion.side);
  e.van?.(door, motion.side);
  if (e.van && motion.loaded) parts.push(...badParcels(e.angle));
  e.drawing.clear();
  paintExpressLayer(e.drawing, parts, e.palette, e.sideView, e.variant);
  if (!e.gpu && e.key) e.drawing.updateCacheTexture();
  e.key = key;
  return true;
}

function studyParts(e: Entry, door: number, side: number) {
  return [
    ...placedExpressCoach(e.variant, e.angle, e.bogies, door, side).filter(
      (p) =>
        expressStudyVisible(p, e.study) &&
        (!e.articulated ||
          (!p.id.startsWith('express:axle:') &&
            !p.id.startsWith('express:bogie:') &&
            !p.id.startsWith('express:gangway:'))),
    ),
    ...expressStudyParts(e.variant, e.study, e.angle),
  ];
}

function addStaticBody(object: Container, e: Entry) {
  if (!e.gpu) return;
  object.addChild(
    coachLayer(
      studyParts(e, 0, 1).filter((p) => !expressIsDoor(p)),
      e.palette,
      false,
    ),
  );
}

function finishExpress(object: Container, e: Entry, vehicleNumber?: string) {
  if (e.variant === 'badPw06' || e.variant === 'elPp04')
    e.van = attachBadVan(
      object,
      e.angle,
      e.sideView,
      vehicleNumber,
      e.variant === 'elPp04',
    );
  updateExpressMotion(object, { door: 0, side: 1 });
  if (!e.gpu) e.drawing.cacheAsTexture({ resolution: 64, antialias: true });
  expressLettering(object, e.variant, e.angle, e.sideView, vehicleNumber);
}
function expressPalette(materials: MaterialPalette, variant: ExpressModel) {
  const palette = pwPostPalette(materials);
  return isBayCoach(variant) || variant === 'bay1270'
    ? { ...palette, roofingFelt: palette.coachRoof }
    : palette;
}
