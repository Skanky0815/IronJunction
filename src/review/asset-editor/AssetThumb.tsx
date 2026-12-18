import { PwPostPortrait } from '../../ui/PwPostPortrait';
import { VehiclePortrait } from '../../ui/VehiclePortrait';
import type { EditorAsset } from './editor-assets';

export function AssetThumb({
  asset,
  variant,
}: {
  asset: EditorAsset;
  variant: string;
}) {
  if (asset.id === 'pwpost')
    return (
      <div className="asset-thumb">
        <PwPostPortrait />
      </div>
    );
  if (asset.vehicle)
    return (
      <div className="asset-thumb">
        <VehiclePortrait vehicle={asset.vehicle(variant)} caption={false} />
      </div>
    );
  return (
    <div className="asset-thumb placeholder" aria-hidden="true">
      {asset.mark.slice(0, 18)}
    </div>
  );
}
