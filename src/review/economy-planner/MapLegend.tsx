const STATIONS = [
  ['playable', 'spielbar'],
  ['virtual', 'virtuell'],
  ['planned', 'geplant'],
] as const;
const LINES = [
  ['main', 'Hauptbahn'],
  ['branch', 'Nebenbahn'],
  ['one-sided', 'Gegenportal fehlt, kein Verkehr'],
  ['planned', 'geplant'],
  ['passenger', 'ohne Güterverkehr oder gesperrt'],
] as const;

export function MapLegend({ planned }: { planned: boolean }) {
  const shown = ([kind]: readonly [string, string]) =>
    !planned || kind === 'planned';
  return (
    <ul className="map-legend" aria-label="Legende">
      {STATIONS.filter(shown).map(([kind, name]) => (
        <li key={kind}>
          <i className={`legend-station is-${kind}`} /> Station {name}
        </li>
      ))}
      {LINES.filter(shown).map(([kind, name]) => (
        <li key={kind}>
          <svg width="26" height="8" aria-hidden="true">
            <line x2="26" y1="4" y2="4" className={`map-line is-${kind}`} />
          </svg>
          {name}
        </li>
      ))}
      <li>Pfeile: geschätzte Tagesmenge in Fahrtrichtung</li>
      <li>Karte verschieben: mittlere Maustaste oder Mausrad</li>
    </ul>
  );
}
