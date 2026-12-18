import { useEditor } from './editor-context';
import { MmField } from './MmField';
import { Calibration } from './TemplateCalibration';
import type { TemplateImage } from './viewport/viewport-template';

function loadImage(file: File, done: (image: TemplateImage) => void) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () =>
    done({ url, width: img.naturalWidth, height: img.naturalHeight });
  img.src = url;
}

function Slider(props: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="field">
      {props.label} <output>{Math.round(props.value * 100)} %</output>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </label>
  );
}

function TemplateControls() {
  const { template: t, setTemplate } = useEditor().view;
  const offset = (axis: 'x' | 'z') => (v: number) =>
    setTemplate({ offset: { ...t.offset, [axis]: v / 1000 } });
  return (
    <>
      <Slider
        label="Deckkraft Vorlage"
        value={t.opacity}
        onChange={(opacity) => setTemplate({ opacity })}
      />
      <Slider
        label="Deckkraft Modell"
        value={t.modelOpacity}
        onChange={(modelOpacity) => setTemplate({ modelOpacity })}
      />
      <MmField label="Versatz X" metres={t.offset.x} onCommit={offset('x')} />
      <MmField label="Versatz Z" metres={t.offset.z} onCommit={offset('z')} />
      <Calibration />
      <button
        type="button"
        onClick={() =>
          setTemplate({ image: null, calibrating: false, points: [] })
        }
      >
        Vorlage entfernen
      </button>
    </>
  );
}

export function TemplatePanel() {
  const { template, setTemplate } = useEditor().view;
  const load = (file?: File) =>
    file &&
    loadImage(file, (image) => setTemplate({ image, scale: 1, points: [] }));
  return (
    <section className="template-panel" aria-label="Hintergrundvorlage">
      <h3>Hintergrundvorlage</h3>
      <input
        type="file"
        accept="image/*"
        aria-label="Vorlage laden"
        onChange={(e) => load(e.target.files?.[0])}
      />
      <p className="hint">Nur für diese Sitzung, wird nicht gespeichert.</p>
      {template.image && <TemplateControls />}
    </section>
  );
}
