import { hasOldStates, openNewStates } from './new-states';
import type { Planner } from './use-planner';

function OldStates({ planner }: { planner: Planner }) {
  return (
    <p className="region-bar is-missing" role="status">
      Dieser Länder-Entwurf hat noch das ältere Netz.
      <button onClick={() => openNewStates(planner)}>
        Länder mit neuem Streckennetz öffnen
      </button>
      Der alte Entwurf bleibt erhalten.
    </p>
  );
}

function RegionNav({ planner }: { planner: Planner }) {
  const { draft, region, openRegion } = planner;
  if (!draft.regions?.length) return null;
  return (
    <nav className="region-bar" aria-label="Kartenausschnitt">
      <button disabled={!region} onClick={() => openRegion(null)}>
        ← Länderkarte
      </button>
      <select
        aria-label="Land anzeigen"
        value={region?.hub ?? ''}
        onChange={(e) => openRegion(e.target.value || null)}
      >
        <option value="">Alle Länder</option>
        {draft.regions.map((r) => (
          <option key={r.hub} value={r.hub}>
            {r.name}
          </option>
        ))}
      </select>
      {!region && <span>Land anklicken für alle Orte</span>}
    </nav>
  );
}

export function RegionBar({ planner }: { planner: Planner }) {
  return (
    <>
      <RegionNav planner={planner} />
      {hasOldStates(planner.draft) && <OldStates planner={planner} />}
    </>
  );
}
