function Mark({ kind, children }: { kind: string; children: string }) {
  return (
    <span>
      <i className={kind} aria-hidden="true" />
      {children}
    </span>
  );
}

export function MapLegend({ trains }: { trains?: boolean }) {
  return (
    <p className="line-legend">
      <Mark kind="legend-rail is-main">Hauptbahn</Mark>
      <Mark kind="legend-rail">Nebenbahn</Mark>
      {trains && (
        <>
          <Mark kind="legend-rail is-double">zweigleisige Strecke</Mark>
          <Mark kind="legend-train is-running">Zug fährt</Mark>
          <Mark kind="legend-train">Zug wartet</Mark>
          <span>Striche trennen die Blockabschnitte</span>
        </>
      )}
    </p>
  );
}
