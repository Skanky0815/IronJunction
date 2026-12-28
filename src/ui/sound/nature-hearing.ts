import { hourOfDay } from '../../rendering/daylight';
import type { Point } from '../../shared/types';
import { nearest, type Habitats } from './nature-sites';
import type { NatureTake } from './recorded-nature';
import type { Ears } from './sound-ears';

export type NatureSound = {
  name: NatureTake;
  gain: number;
  pan: number;
  gap: number;
  delay: number;
};

const rise = (x: number, lo: number, hi: number) =>
  Math.max(0, Math.min(1, (x - lo) / (hi - lo)));

export function sky(time: number) {
  const hour = hourOfDay(time);
  const day = rise(hour, 5.5, 7.5) * (1 - rise(hour, 18, 20.5));
  const morning = day * (1 - rise(hour, 8, 10));
  const evening = rise(hour, 16.5, 18.75) * (1 - rise(hour, 19.5, 20.75));
  const night = 1 - day;
  return { day, morning, evening, night };
}

function surroundings(sites: Habitats, at: Point) {
  const wood = nearest(at, sites.wood, 155);
  const field = nearest(at, sites.field, 155);
  const village = nearest(at, sites.village, 120);
  const station = nearest(at, sites.station, 68);
  const harbour = nearest(at, sites.harbour, 110);
  const steamer = nearest(at, sites.steamer, 195);
  const town = nearest(at, sites.town, 78);
  return { wood, field, village, station, harbour, steamer, town };
}

function mixer(ears: Ears) {
  const sounds: NatureSound[] = [];
  const height = 1 / (1 + (ears.height / 135) ** 1.5);
  function add(
    name: NatureTake,
    level: number,
    point?: Point,
    gap = 0,
    delay = 0,
  ) {
    const gain = level * height;
    if (gain < 0.0005) return;
    const pan = point ? 0.62 * Math.tanh(ears.side(point)) : 0;
    sounds.push({ name, gain, pan, gap, delay });
  }
  return { sounds, add };
}

type Add = ReturnType<typeof mixer>['add'];
type Places = ReturnType<typeof surroundings>;
type Light = ReturnType<typeof sky>;

function animals(
  add: Add,
  { wood, field, village, station }: Places,
  { day, night, morning, evening }: Light,
) {
  add('dawn', 0.13 * morning, wood.point ?? village.point, 37, 0.4);
  add(
    'songbird',
    (day - 0.8 * morning) * (0.07 + 0.1 * wood.weight),
    wood.point,
    29,
    1.3,
  );
  add('drumming', 0.14 * day * wood.weight, wood.point, 83, 6);
  add('rooster', 0.083 * morning * village.weight, village.point, 119, 4);
  add('dog', 0.042 * village.weight, village.point, 137, 15);
  add('crow', 0.075 * evening, field.point ?? wood.point, 73, 3);
  add('pigeon', 0.18 * day * station.weight, station.point, 54, 2.4);
  add('owl', 0.064 * night * wood.weight, wood.point, 94, 4.5);
}

function streetsAndQuay(
  add: Add,
  { harbour, steamer, town }: Places,
  { day }: Light,
) {
  add('gulls', 0.138 * harbour.weight * day, harbour.point, 42, 0.65);
  add('mooring', 0.19 * harbour.weight, harbour.point, 34, 4.7);
  add('horn', 0.073 * steamer.weight, steamer.point, 153, 12);
  add('carriage', 0.22 * town.weight * day, town.point, 48, 0.5);
  add('shop', 0.115 * town.weight * day, town.point, 78, 4);
  add(
    'dishes',
    0.076 * town.weight * (0.28 + 0.72 * day),
    town.point,
    59,
    15.5,
  );
}

export function natureSounds(sites: Habitats, ears: Ears, time: number) {
  const light = sky(time);
  const places = surroundings(sites, ears.at);
  const { day, night, evening } = light;
  const { wood, field } = places;
  const { sounds, add } = mixer(ears);
  add('breeze', 0.033 + wood.weight * 0.032);
  add('meadow', 0.028 * field.weight * day, field.point);
  add(
    'crickets',
    (0.04 + 0.07 * field.weight) * (night + 0.55 * evening),
    field.point,
  );
  animals(add, places, light);
  streetsAndQuay(add, places, light);
  return sounds;
}
