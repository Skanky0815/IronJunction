import type { Network } from '../shared/types';
import { quayWorld } from '../levels/quay';
import { scenePlan } from '../rendering/scene-mode';

const villageViews: Record<string, { x: number; y: number; zoom: number }> = {
  kuehe: { x: 127.5, y: -61, zoom: 23 },
  schafe: { x: 270, y: 57, zoom: 34 },
  teich: { x: 407, y: 55, zoom: 17 },
  bienen: { x: 244, y: -45, zoom: 18 },
  schulhof: { x: 506, y: 196, zoom: 14 },
  schmiede: { x: 498, y: 105, zoom: 18 },
};

export const natureScenes = [
  { id: 'hoerprobe-kuehe', kind: 'Natur · Kuhweide', hour: 11, view: 'kuehe' },
  {
    id: 'hoerprobe-schafe',
    kind: 'Natur · Schafweide',
    hour: 14,
    view: 'schafe',
  },
  {
    id: 'hoerprobe-enten',
    kind: 'Natur · Enten am Teich',
    hour: 13,
    view: 'teich',
  },
  {
    id: 'hoerprobe-froesche',
    kind: 'Natur · Frösche am Abend',
    hour: 19.25,
    view: 'teich',
  },
  {
    id: 'hoerprobe-bienen',
    kind: 'Natur · Bienen und Hummeln in der Obstwiese',
    hour: 11,
    view: 'bienen',
  },
  {
    id: 'hoerprobe-schmiede',
    kind: 'Umgebung · Schmiede in Westhafen',
    hour: 14,
    view: 'schmiede',
  },
  {
    id: 'hoerprobe-schulhof',
    kind: 'Umgebung · Schulpause in Falkenried',
    hour: 10,
    view: 'schulhof',
  },
  {
    id: 'hoerprobe-automobil',
    kind: 'Umgebung · Automobil in Westhafen',
    hour: 10 + 17 / 60 + 1 / 3600,
    view: 'geschaefte',
  },
  {
    id: 'hoerprobe-mittag',
    kind: 'Umgebung · Mittagsgeläut',
    hour: 12 + 57 / 3600,
    view: 'kirche',
  },
  {
    id: 'hoerprobe-abendgelaeut',
    kind: 'Umgebung · Abendgeläut',
    hour: 18 + 57 / 3600,
    view: 'kirche',
  },
  {
    id: 'hoerprobe-kirche',
    kind: 'Umgebung · Drei Uhr an der Dorfkirche',
    hour: 15 - 5 / 3600,
    view: 'kirche',
  },
  {
    id: 'hoerprobe-natur',
    kind: 'Natur · Morgen im Dorf',
    hour: 7.5,
    view: 'dorfkern',
  },
  {
    id: 'hoerprobe-wald',
    kind: 'Natur · Mittag an der Waldkurve',
    hour: 12,
    view: 'waldkurve',
  },
  {
    id: 'hoerprobe-tauben',
    kind: 'Natur · Tauben am Bahnhof',
    hour: 14,
    view: 'vorplatz',
  },
  {
    id: 'hoerprobe-abend',
    kind: 'Natur · Abend auf der Weide',
    hour: 18.75,
    view: 'pferdeweide',
  },
  {
    id: 'hoerprobe-nacht',
    kind: 'Natur · Nacht am Waldrand',
    hour: 20.8,
    view: 'waldkurve',
  },
  {
    id: 'hoerprobe-hafen',
    kind: 'Umgebung · Am Dampfer in Westhafen',
    hour: 11,
    view: 'dampfer',
  },
  {
    id: 'hoerprobe-stadt',
    kind: 'Umgebung · Westhafener Geschäftsstraße',
    hour: 15,
    view: 'geschaefte',
  },
];

export function natureView(network: Network, key: string) {
  if (key === 'dampfer' && network.quay)
    return { ...quayWorld(network.quay, { x: 100, y: 3 }), zoom: 10 };
  if (key === 'geschaefte') return { x: 129, y: -67, zoom: 10 };
  if (Object.hasOwn(villageViews, key)) return villageViews[key];
  return scenePlan(network)?.views?.[key];
}
