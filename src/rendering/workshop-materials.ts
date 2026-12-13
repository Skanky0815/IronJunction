import type { MaterialPalette } from './coal-materials';

type LocomotivePalette = MaterialPalette & { workshop?: MaterialPalette };

export function locomotiveMaterials(
  platform: MaterialPalette,
  coal: MaterialPalette,
): LocomotivePalette {
  return { ...platform, coal: coal.coal, workshop: coal };
}

export function workshopMaterials({
  workshop,
  ...materials
}: LocomotivePalette): MaterialPalette {
  return { ...workshop, ...materials, locomotivePaint: materials.iron };
}
