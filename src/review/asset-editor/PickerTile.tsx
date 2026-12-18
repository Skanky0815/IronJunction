import { Lock } from 'lucide-react';
import type { EditorAsset } from './editor-assets';
import { AssetThumb } from './AssetThumb';
import { useOpenAsset } from './picker-open';
import { useSharedIndex } from './use-shared';
import type { SharedIndex } from './editor-shared';

function status(a: EditorAsset, index: SharedIndex | null) {
  if (!a.available) return 'Noch nicht im Asset-Editor';
  const known =
    index && ![...index.assets.values()].some((l) => l.includes(a.label));
  return known ? 'Nur Ansicht' : 'Bearbeitbar';
}

function Variants({ asset }: { asset: EditorAsset }) {
  const open = useOpenAsset();
  if (!asset.available || asset.variants.length < 2) return null;
  return (
    <div className="variant-chips">
      {asset.variants.map((v) => (
        <button key={v.id} type="button" onClick={() => open(asset, v.id)}>
          {v.label}
        </button>
      ))}
    </div>
  );
}

export function Tile({ asset }: { asset: EditorAsset }) {
  const open = useOpenAsset();
  const index = useSharedIndex();
  const thumb = asset.available ? (
    <AssetThumb asset={asset} variant={asset.variants[0].id} />
  ) : (
    <div className="asset-thumb placeholder">
      <Lock size={16} aria-hidden="true" />
    </div>
  );
  return (
    <li className="asset-tile" data-available={asset.available}>
      <button
        type="button"
        disabled={!asset.available}
        onClick={() => open(asset)}
      >
        {thumb}
        <span>{asset.label}</span>
        <small>{status(asset, index)}</small>
      </button>
      <Variants asset={asset} />
    </li>
  );
}
