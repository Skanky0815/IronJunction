import { lazy, Suspense } from 'react';
import { usePreviewVisibility } from './usePreviewVisibility';
import type { FleetEntry } from './fleet-data';

const Portrait = lazy(() =>
  import('../../ui/VehiclePortrait').then((m) => ({
    default: m.VehiclePortrait,
  })),
);

export function FleetPortrait({
  vehicle,
}: {
  vehicle: FleetEntry['variants'][number];
}) {
  const { host, visible } = usePreviewVisibility();
  return (
    <div ref={host} className="landing-fleet-portrait">
      {visible && (
        <Suspense fallback={<span>Fahrzeugansicht wird geladen …</span>}>
          <Portrait vehicle={vehicle} />
        </Suspense>
      )}
    </div>
  );
}
