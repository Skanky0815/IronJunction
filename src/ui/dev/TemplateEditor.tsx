import type { GameState, ServiceId } from '../../shared/types';
import { locomotiveClasses } from '../../simulation/locomotive-classes';
import { finishedLocomotive } from '../../simulation/finished-vehicles';
import { formationLength } from '../../simulation/service-formation';
import { TemplateWagons, metres } from './TemplateWagons';
import { TemplateServices } from './TemplateServices';
import { formationOf, type TrainTemplate } from './train-template-store';

const locomotives = locomotiveClasses.filter(finishedLocomotive);

type Props = {
  state: GameState;
  template: TrainTemplate;
  onChange: (t: TrainTemplate) => void;
  onAssign: (service: ServiceId) => void;
};

function Head(p: Props) {
  const t = p.template;
  return (
    <div className="template-head">
      <label>
        Name
        <input
          value={t.name}
          onChange={(e) => p.onChange({ ...t, name: e.target.value })}
        />
      </label>
      <label>
        Lok
        <select
          value={t.locomotive}
          onChange={(e) => p.onChange({ ...t, locomotive: e.target.value })}
        >
          {locomotives.map((c) => (
            <option key={c.model} value={c.model}>
              {c.short}
              {c.tender ? ' mit Tender' : ''}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function Length({ template }: { template: TrainTemplate }) {
  const length = formationLength(formationOf(template));
  return (
    <p className="template-length" data-testid="template-length">
      {length === null
        ? 'Länge unbekannt: Fahrzeug fehlt.'
        : `Gesamtlänge ${metres(length)} · Lok und ${template.wagons.length} Wagen`}
    </p>
  );
}

export function TemplateEditor(p: Props) {
  return (
    <div className="template-editor">
      <Head {...p} />
      <TemplateWagons
        locomotive={p.template.locomotive}
        wagons={p.template.wagons}
        onChange={(wagons) => p.onChange({ ...p.template, wagons })}
      />
      <Length template={p.template} />
      <TemplateServices {...p} />
    </div>
  );
}
