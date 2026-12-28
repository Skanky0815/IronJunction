import type { Network } from '../shared/types';
import { quayWorld } from '../levels/quay';
import { scenePlan } from '../rendering/scene-mode';

export const natureScenes = [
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
  return scenePlan(network)?.views?.[key];
}
