import type { MaterialKind } from './assembly';
export const LOCOMOTIVE_TEXTURE_ALPHA = 0.11;

export function verticalGrain(material?: MaterialKind) {
  return (
    material === 'wagonCabWood' ||
    material === 'wagonGreenWood' ||
    material === 'sawmillBoard' ||
    material === 'coachPaint' ||
    material === 'wagonWhite'
  );
}

export function textureTint(material?: MaterialKind) {
  if (material === 'wagonGreenWood') return 0x68dbbe;
  if (material === 'wagonInteriorWood') return 0xb9cbd8;
  if (material === 'wagonWood' || material === 'wagonCabWood') return 0xc07d6b;
  if (material === 'pw3Roof') return 0xc6cdc9;
  if (material === 'coachRoof') return 0xe7d6b2;
  if (material === 'wagonRoof') return 0x89857b;
  if (material === 'quarryChimney') return 0x7d6a62;
  if (material === 'quarryBallast') return 0xbfd3ff;
  if (material === 'sawmillBoard') return 0xe7d6b7;
  if (material === 'sawmillBeam') return 0x746044;
  if (material === 'sawmillRoof') return 0x7d8b9b;
  if (material === 'stationOchreBrick') return 0xd7ffb5;
  if (material === 'stationSlate') return 0x819bb0;
  if (material === 'roofingFelt') return 0x59677f;
  if (material === 'platformWeatheredWood') return 0xa6c9ef;
  if (material === 'platformGreenWood') return 0x3daeda;
  return 0xffffff;
}
export function textureRepeatScale(material?: MaterialKind) {
  if (material === 'cabMetal') return 0.22;
  if (material === 'cabWood') return 0.63;
  if (material === 'trackSand') return 4;
  return material === 'quarryBallast' ? 1.7 : 1;
}
