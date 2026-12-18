import raw from './pwpost.params.json' with { type: 'json' };
import { parseAssetParams } from './asset-params-parse';
import type { VariantParams } from './asset-params';

export const PWPOST_PARAMS = parseAssetParams(raw);
export const PWPOST_VARIANT = 'standard';
export const pwpostVariant = (variant = PWPOST_VARIANT): VariantParams =>
  PWPOST_PARAMS.variants[variant] ?? PWPOST_PARAMS.variants[PWPOST_VARIANT];
