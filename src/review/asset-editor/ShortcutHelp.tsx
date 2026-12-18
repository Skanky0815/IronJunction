import { useEditor } from './editor-context';

export const SHORTCUTS: [string, string][] = [
  ['1 – 4', 'Ansicht Links, Rechts, Oben, Unten'],
  ['M', 'Messen ein/aus'],
  ['K', 'Kollisionen ein/aus'],
  ['Strg/Cmd + Z', 'Rückgängig'],
  ['Strg/Cmd + Umschalt + Z', 'Wiederholen'],
  ['Alt', 'Beim Verschieben frei (1 mm) statt Raster'],
  ['?', 'Diese Übersicht'],
  ['Esc', 'Übersicht schließen, Messziel lösen'],
];

export function ShortcutHelp() {
  const { view } = useEditor();
  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Tastenkürzel"
      onClick={() => view.set({ help: false })}
    >
      <div className="overlay-card" onClick={(e) => e.stopPropagation()}>
        <h2>Tastenkürzel</h2>
        <dl>
          {SHORTCUTS.map(([key, label]) => (
            <div key={key}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => view.set({ help: false })}>
          Schließen
        </button>
      </div>
    </div>
  );
}
