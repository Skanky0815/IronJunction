import { bayBaggage } from './bay-baggage';
import { bavarianCoaches } from './bay-express';

export const bayCars = { ...bavarianCoaches, bay06: bayBaggage };
export const hasBayEntrance = (model: string) =>
  Object.values(bayCars).some((c) => c.model === model);
export const bayStep = (length: number, end: number) => ({
  x: end * (length / 2 - 1.0975),
  y: end * 1.36,
  z: 0.605,
});
