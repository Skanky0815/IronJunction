import { useState } from 'react';
import { useEditor, formatMm } from './editor-context';

function KnownLength(props: { measured: number }) {
  const { template, setTemplate } = useEditor().view;
  const [known, setKnown] = useState('1000');
  const apply = () => {
    const length = Number(known) / 1000;
    if (length > 0 && props.measured > 0)
      setTemplate({
        scale: template.scale * (length / props.measured),
        calibrating: false,
        points: [],
      });
  };
  return (
    <div className="calibration">
      <p className="hint">Gemessen: {formatMm(props.measured)} mm</p>
      <label className="field">
        Bekannte Länge (mm)
        <input
          type="number"
          value={known}
          onChange={(e) => setKnown(e.target.value)}
        />
      </label>
      <button type="button" onClick={apply}>
        Maßstab übernehmen
      </button>
    </div>
  );
}

export function Calibration() {
  const { template, setTemplate } = useEditor().view;
  const [a, b] = template.points;
  if (!template.calibrating)
    return (
      <button
        type="button"
        onClick={() => setTemplate({ calibrating: true, points: [] })}
      >
        Maßstab über zwei Punkte setzen
      </button>
    );
  if (!b)
    return (
      <p className="hint">Punkt {a ? 2 : 1} von 2 auf der Vorlage anklicken.</p>
    );
  return <KnownLength measured={Math.hypot(a.x - b.x, a.z - b.z)} />;
}
