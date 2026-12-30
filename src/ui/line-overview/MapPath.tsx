import type { Railway } from '../../shared/railways';
import { RailwayEmblem } from '../common/RailwayEmblem';

export function MapPath(props: {
  place: { name: string; railway: Railway } | null;
  toRealm: () => void;
  toHome: () => void;
}) {
  const { place, toRealm, toHome } = props;
  return (
    <nav className="line-path" aria-label="Kartenausschnitt">
      {place ? (
        <>
          <button className="secondary" onClick={toRealm}>
            Gesamtnetz
          </button>
          <span aria-hidden="true">›</span>
          <b aria-current="page">
            <RailwayEmblem region={place.railway} />
            {place.name}
          </b>
        </>
      ) : (
        <b aria-current="page">Gesamtnetz</b>
      )}
      <button className="secondary line-path-home" onClick={toHome}>
        Zu meinem Dienstort
      </button>
    </nav>
  );
}
