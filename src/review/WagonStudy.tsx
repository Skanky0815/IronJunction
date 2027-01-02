import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { railwayIds, railways, type Railway } from '../shared/railways';
import { wagonClasses, type WagonClass } from '../simulation/wagon-classes';
import { finishedWagon } from '../simulation/finished-vehicles';
import { usePreviewVisibility } from '../ui/common/usePreviewVisibility';
import { VehiclePortrait } from '../ui/VehiclePortrait';

function Wagon({ c, railway }: { c: WagonClass; railway: Railway }) {
  const { host, visible } = usePreviewVisibility();
  const administration = c.suppliers.includes(railway)
    ? railway
    : c.suppliers[0];
  const kind = c.group === 'Person' ? 'coach' : 'wagon';
  return (
    <article>
      <b>
        {c.mark} · {c.name}
      </b>{' '}
      <small>
        {' '}
        · {c.suppliers.length === 1 ? 'nur ' : ''}
        {railways[administration]}
      </small>
      <div ref={host}>
        {visible ? (
          <VehiclePortrait
            caption={false}
            vehicle={{ model: c.model, kind, administration }}
          />
        ) : (
          <div className="vehicle-side-image" aria-hidden="true" />
        )}
      </div>
    </article>
  );
}

function Study() {
  const [railway, choose] = useState<Railway>('preussen');
  return (
    <>
      <h2>Positionen am Wagenkasten</h2>
      <label>
        Verbandswagen der Verwaltung
        <select
          value={railway}
          onChange={(event) => choose(event.target.value as Railway)}
        >
          {railwayIds.map((id) => (
            <option key={id} value={id}>
              {railways[id]}
            </option>
          ))}
        </select>
      </label>
      {wagonClasses.filter(finishedWagon).map((c) => (
        <Wagon key={c.key} c={c} railway={railway} />
      ))}
    </>
  );
}

export function showWagons(host: HTMLElement) {
  createRoot(host).render(<Study />);
  if (location.hash === '#wagenpark')
    requestAnimationFrame(() => host.scrollIntoView());
}
