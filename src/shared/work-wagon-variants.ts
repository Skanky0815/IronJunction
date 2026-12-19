import type { Railway } from './railways';

export const workVariants = [
  {
    key: 'xcab',
    model: 'X · Arbeitswagen mit Bremserhaus',
    name: 'Bremserhaus',
    number: '3126',
    stand: 'house',
  },
  {
    key: 'x',
    model: 'X · Arbeitswagen',
    name: 'Ohne Bremsstand',
    number: '3127',
    stand: 'plain',
  },
  {
    key: 'xplatform',
    model: 'X · Arbeitswagen mit Handbremsbühne',
    name: 'Handbremsbühne',
    number: '3128',
    stand: 'platform',
  },
] as const;

export const workVariant = (key: string) =>
  workVariants.find((v) => v.key === key);

export function workNumber(administration: Railway, number: string) {
  return administration === 'preussen' ? 'Magdeburg ' + number : number;
}
