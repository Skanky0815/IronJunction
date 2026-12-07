import { Text } from 'pixi.js';

export type PlateKind = 'front' | 'cab' | 'tender';
export const PLATE_SIZE: Record<PlateKind, number> = {
  front: 0.13,
  cab: 0.1,
  tender: 0.11,
};
export const PLATE_COLOR = 0xd9c38b;

export function locoIdentity(number: string) {
  const plain = number.replace(/K\.?\s?P\.?\s?E\.?\s?V\.?/g, '').trim();
  const [cls, serial] = plain.split('·').map((part) => part.trim());
  return serial
    ? { cls, serial }
    : { cls: '', serial: plain.match(/\d+$/)?.[0] ?? plain };
}

export function plateText(kind: PlateKind, number: string) {
  const { cls, serial } = locoIdentity(number);
  return kind === 'cab' && cls ? `${cls}\n${serial}` : serial;
}

export function plaqueText(text: string) {
  return new Text({
    text,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: PLATE_COLOR,
      align: 'center',
      fontWeight: 'bold',
    },
  });
}
