export const groundAtlasLayout: {
  readonly width: number;
  readonly height: number;
  readonly columns: number;
  readonly stride: number;
  readonly gutter: number;
  readonly tilePixels: number;
};
export function canonicalGroundMask(mask: number): number;
export const groundAtlasMasks: readonly number[];
export const groundAtlasIndices: readonly number[];
