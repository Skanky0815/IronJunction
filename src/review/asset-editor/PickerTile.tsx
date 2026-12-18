import { Lock } from 'lucide-react';
import type { EditorAsset } from './editor-assets';
import { AssetThumb } from './AssetThumb';
import { useOpenAsset } from './picker-open';

const status = (a: EditorAsset) =>
  a.editable
    ? 'Bearbeitbar'
    : a.available
      ? 'Nur Ansicht'
      : 'Noch nicht im Asset-Editor';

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
        <small>{status(asset)}</small>
      </button>
      <Variants asset={asset} />
    </li>
  );
}
