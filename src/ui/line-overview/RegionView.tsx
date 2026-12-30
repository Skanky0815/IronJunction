import { useCallback, useMemo } from 'react';
import type { RealmNetwork, RealmRegion } from '../../levels/network/realm';
import { DetailPane } from './DetailPane';
import { MapLegend } from './MapLegend';
import { regionScene } from './map-scene';
import { NetworkMap } from './NetworkMap';
import { RegionDetail, TownDetail } from './PlaceDetail';
import type { Fit } from './use-map-camera';

const NONE = new Set<string>();

function useRegionScene(realm: RealmNetwork, region: RealmRegion) {
  return useMemo(() => {
    const scene = regionScene(realm, region);
    const [focus] = scene.places;
    const fit: Fit = { box: scene.box, most: 1.25, foot: 50, focus };
    return { scene, fit };
  }, [realm, region]);
}

type Props = {
  realm: RealmNetwork;
  region: RealmRegion;
  town: string | null;
  setTown: (update: (town: string | null) => string | null) => void;
  open: (region: string) => void;
};

export function RegionView(props: Props) {
  const { realm, region, town, setTown, open } = props;
  const { scene, fit } = useRegionScene(realm, region);
  const pick = useCallback(
    (id: string) => setTown((old) => (old === id ? null : id)),
    [setTown],
  );
  return (
    <div className="line-sheet">
      <NetworkMap
        key={region.id}
        {...{ scene, fit, open, pick }}
        name={region.name}
        railway={region.railway}
        picked={town}
        live={NONE}
      />
      <DetailPane>
        {town ? (
          <TownDetail realm={realm} region={region} town={town} />
        ) : (
          <RegionDetail region={region} />
        )}
      </DetailPane>
      <MapLegend />
    </div>
  );
}
