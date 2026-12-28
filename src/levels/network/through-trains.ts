import { goodsPool, goodsAlternative } from './goods-pool';
import type { LocomotiveAssignment } from '../../simulation/train-services';
import type {
  MovementMode,
  ThroughServiceId,
  Vehicle,
} from '../../shared/types';
export type Car = {
  mark: string;
  key?: string;
  cargo: string;
  load: number;
  brakeCab?: boolean;
  facing?: Vehicle['facing'];
};
type FormationRule =
  | { formation: 'passenger'; pool?: never }
  | { formation: 'mixed'; pool?: typeof goodsPool };

export type ThroughTrain = FormationRule & {
  staging?: { status: string; mode: MovementMode };
  alternate?: LocomotiveAssignment;
  prefix: string;
  owner: string;
  serial: number;
  cars: Car[];
};

const reisende = (load: number) => ({ cargo: 'Reisende', load });

export const previousMilitaryCars: Car[] = [
  { mark: 'Pw3', cargo: 'Gepäck', load: 2, facing: -1 },
  { mark: 'C3', key: 'c3', ...reisende(4) },
  { mark: 'C3', key: 'c3', ...reisende(4), facing: -1 },
  { mark: 'ABC4', key: 'abc4', ...reisende(3) },
  { mark: 'Gnfwl', cargo: 'Pferde', load: 5, facing: 1 },
  { mark: 'Gnfwl', cargo: 'Pferde', load: 5, facing: -1 },
  { mark: 'G', cargo: 'Munition', load: 6, brakeCab: true },
  { mark: 'Sml (Ru)', cargo: 'Geschütz', load: 3, brakeCab: true },
  { mark: 'Sml (Ru)', cargo: 'Geschütz verdeckt', load: 3 },
  { mark: 'Sml (Ru)', cargo: 'Geschütz', load: 3, facing: -1 },
  { mark: 'Sml (Ru)', cargo: 'Geschütz verdeckt', load: 3 },
  { mark: 'Sml (Ru)', cargo: 'Geschütz', load: 3, brakeCab: true },
];

export const throughTrains: Record<ThroughServiceId, ThroughTrain> = {
  express: {
    alternate: {
      id: 't18-01',
      model: 'Preußische T 18',
      number: 'T 18 · 8404',
    },
    formation: 'passenger',
    prefix: 'schnellzugwagen',
    owner: 'Schnellzugdienst',
    serial: 41200,
    cars: [
      { mark: 'Pw4', cargo: 'Gepäck', load: 2, facing: -1 },
      { mark: 'CC', ...reisende(6) },
      { mark: 'ABC4', ...reisende(5) },
      { mark: 'CC', ...reisende(6), facing: -1 },
      { mark: 'CC', ...reisende(6) },
      { mark: 'PwPost', cargo: 'Post', load: 2 },
    ],
  },
  rapid: {
    formation: 'passenger',
    prefix: 'szugwagen',
    owner: 'Schnellzugdienst',
    serial: 41300,
    cars: [
      { mark: 'Pw4ü', cargo: 'Gepäck', load: 2, facing: -1 },
      { mark: 'C4ü', ...reisende(5) },
      { mark: 'BC4ü', ...reisende(4), facing: 1 },
      { mark: 'AB4ü', ...reisende(3), facing: -1 },
      { mark: 'BC4ü', ...reisende(4), facing: -1 },
      { mark: 'C4ü', ...reisende(5) },
    ],
  },
  special: {
    formation: 'mixed',
    staging: { status: 'Sonderzug', mode: 'train' },
    prefix: 'sonderzugwagen',
    owner: 'Militärverwaltung',
    serial: 71400,
    cars: [
      ...previousMilitaryCars.slice(0, 4),
      { mark: 'WL6ü', key: 'wl6u', ...reisende(2) },
      ...previousMilitaryCars.slice(4, 9),
      ...previousMilitaryCars.slice(-1),
    ],
  },
  goods: {
    formation: 'mixed',
    pool: goodsPool,
    alternate: goodsAlternative,
    prefix: 'dg-wagen',
    owner: 'Durchgangsgüterverkehr',
    serial: 61300,
    cars: [
      { mark: 'Pwg', cargo: 'Leer', load: 0, facing: -1 },
      { mark: 'G', cargo: 'Stückgut', load: 10, brakeCab: true },
      { mark: 'G', cargo: 'Stückgut', load: 8 },
      { mark: 'Ommk', cargo: 'Kohle', load: 20, brakeCab: true },
      { mark: 'Otmmk', cargo: 'Kohle', load: 18 },
      { mark: 'Sml (Ru)', cargo: 'Rundholz', load: 14 },
      { mark: 'G', cargo: 'Getreide', load: 12, brakeCab: true },
      { mark: 'Omk', cargo: 'Schotter', load: 15 },
      { mark: 'Omk', cargo: 'Rüben', load: 12, brakeCab: true },
      { mark: 'G', cargo: 'Getreide', load: 12 },
      { mark: 'Sml (Ru)', cargo: 'Schnittholz', load: 14, brakeCab: true },
      { mark: 'Ommk', cargo: 'Kohle', load: 20 },
      { mark: 'G', cargo: 'Stückgut', load: 9, brakeCab: true },
      { mark: 'Otmmk', cargo: 'Schotter', load: 18 },
      { mark: 'G', cargo: 'Getreide', load: 12 },
      { mark: 'Omk', cargo: 'Rüben', load: 12 },
      { mark: 'Ommk', cargo: 'Kohle', load: 20 },
      { mark: 'G', cargo: 'Stückgut', load: 11 },
      { mark: 'Omk', cargo: 'Kohle', load: 15, brakeCab: true },
      { mark: 'Omk', cargo: 'Schotter', load: 15 },
    ],
  },
};
