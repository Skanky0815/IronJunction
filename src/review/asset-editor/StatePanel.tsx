import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useEditor } from './editor-context';
import type { StateControl } from './editor-assets';

function usePlayback(playing: boolean) {
  const { asset, dispatch } = useEditor();
  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const t = (performance.now() - start) / 4000;
      const value = (1 - Math.cos(t * 2 * Math.PI)) / 2;
      for (const s of asset.states.filter((s) => s.animated))
        dispatch({ type: 'animate', id: s.id, value });
    }, 80);
    return () => clearInterval(timer);
  }, [playing, asset, dispatch]);
}

type ControlProps = {
  control: StateControl;
  value: number;
  set: (v: number) => void;
};

function Choice({ control, value, set }: ControlProps) {
  return (
    <label className="field">
      {control.label}
      <select value={value} onChange={(e) => set(Number(e.target.value))}>
        {control.options!.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Control({ control }: { control: StateControl }) {
  const { state, dispatch } = useEditor();
  const value = state.animation[control.id] ?? 0;
  const set = (v: number) =>
    dispatch({ type: 'animate', id: control.id, value: v });
  if (control.options)
    return <Choice control={control} value={value} set={set} />;
  return (
    <label className="field">
      {control.label} <output>{Math.round(value * 100)} %</output>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
    </label>
  );
}

function PlayButton() {
  const [playing, setPlaying] = useState(false);
  usePlayback(playing);
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={() => setPlaying(!playing)}
      aria-pressed={playing}
    >
      <Icon size={14} aria-hidden="true" />
      {playing ? 'Anhalten' : 'Abspielen'}
    </button>
  );
}

export function StatePanel() {
  const { asset } = useEditor();
  if (!asset.states.length)
    return (
      <p className="hint">
        Für dieses Asset gibt es keine Zustände zur Vorschau.
      </p>
    );
  return (
    <div className="state-panel">
      {asset.states.map((c) => (
        <Control key={c.id} control={c} />
      ))}
      <PlayButton />
      <p className="hint">Nur Vorschau; Zustände werden nicht gespeichert.</p>
    </div>
  );
}
