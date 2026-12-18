import { pwpostAnchors } from '../../rendering/pwpost-model';
import { PART_LIBRARY } from '../../rendering/part-library';

export type EditTarget = {
  file: string;
  variants: string[];
  parts: string[];
  anchors: string[];
};
export type EditTargets = {
  assets: Record<string, EditTarget>;
  library: string[];
};
export function editTargets(): EditTargets {
  return {
    assets: {
      pwpost: {
        file: 'src/rendering/pwpost.params.json',
        variants: ['standard'],
        parts: ['cab-underplate'],
        anchors: Object.keys(pwpostAnchors()),
      },
    },
    library: Object.keys(PART_LIBRARY),
  };
}
