import { CircleHelp, MousePointer2, Ruler, TriangleAlert } from 'lucide-react';
import { useEditor } from './editor-context';
import { VIEWS } from './viewport/viewport-camera';
import { ShowMenu } from './ShowMenu';
import type { Compare } from './use-view-options';

const SNAPS = [1, 5, 10, 50];

function ViewGroup() {
  const { view } = useEditor();
  return (
    <div className="tool-group" role="group" aria-label="Ansichten">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          aria-pressed={view.options.view === v.id}
          title={`Taste ${v.key}`}
          onClick={() => view.showView(v.id)}
        >
          {v.label}
        </button>
      ))}
      <button
        type="button"
        aria-pressed={view.options.view === 'free'}
        onClick={() => view.showView('free')}
      >
        Frei
      </button>
    </div>
  );
}

function SnapSelect() {
  const { state, dispatch } = useEditor();
  return (
    <label className="snap">
      Raster
      <select
        value={state.snapMm}
        onChange={(e) => dispatch({ type: 'snap', mm: Number(e.target.value) })}
        title="Alt beim Schieben: frei (1 mm)"
      >
        {SNAPS.map((s) => (
          <option key={s} value={s}>
            {s} mm
          </option>
        ))}
      </select>
    </label>
  );
}

function ToolGroup() {
  const { view } = useEditor();
  const tool = view.options.tool;
  const toggle = () =>
    view.set({ tool: tool === 'measure' ? 'select' : 'measure' });
  return (
    <div className="tool-group" role="group" aria-label="Werkzeuge">
      <button
        type="button"
        aria-pressed={tool === 'select'}
        onClick={() => view.set({ tool: 'select' })}
      >
        <MousePointer2 size={14} aria-hidden="true" /> Auswählen
      </button>
      <button
        type="button"
        aria-pressed={tool === 'measure'}
        onClick={toggle}
        title="Taste M"
      >
        <Ruler size={14} aria-hidden="true" /> Messen
      </button>
      <SnapSelect />
    </div>
  );
}

function CollisionChip() {
  const { view, derived } = useEditor();
  const n = derived.collisions.length;
  return (
    <div className="tool-group" role="group" aria-label="Kollisionen">
      <button
        type="button"
        className="chip"
        data-alert={n > 0}
        aria-pressed={view.options.collisions}
        onClick={() => view.set({ collisions: !view.options.collisions })}
        title="Neue Überschneidungen gegenüber dem Original · Taste K"
      >
        <TriangleAlert size={14} aria-hidden="true" /> {n}{' '}
        {n === 1 ? 'Kollision' : 'Kollisionen'}
      </button>
    </div>
  );
}

function OptionGroup() {
  const { view } = useEditor();
  return (
    <div className="tool-group options" role="group" aria-label="Optionen">
      <label className="snap">
        Vergleich
        <select
          value={view.options.compare}
          onChange={(e) => view.set({ compare: e.target.value as Compare })}
        >
          <option value="off">Aus</option>
          <option value="overlay">Überlagert</option>
          <option value="side">Nebeneinander</option>
        </select>
      </label>
      <ShowMenu />
      <button
        type="button"
        className="icon"
        aria-label="Tastenkürzel"
        title="Taste ?"
        onClick={() => view.set({ help: true })}
      >
        <CircleHelp size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

export function Toolbar() {
  return (
    <div className="editor-toolbar">
      <ViewGroup />
      <ToolGroup />
      <CollisionChip />
      <OptionGroup />
    </div>
  );
}
