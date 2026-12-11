import { useState } from 'react';
import type { ServiceId } from '../../shared/types';
import { Dialog } from '../common/Dialog';
import type { AppCtx } from '../app/derive';
import { TemplateEditor } from './TemplateEditor';
import {
  formationOf,
  loadTemplates,
  newTemplate,
  storeTemplates,
  type TrainTemplate,
} from './train-template-store';
import '../transfers/transfers.css';
import './train-templates.css';

function useTemplates() {
  const [templates, setTemplates] = useState(loadTemplates);
  const [selected, setSelected] = useState(templates[0]?.id ?? null);
  const [saved, setSaved] = useState(true);
  const update = (next: TrainTemplate[]) => {
    setTemplates(next);
    setSaved(false);
  };
  const save = () => setSaved(storeTemplates(templates));
  return { templates, selected, setSelected, saved, update, save };
}

function Current({ ctx }: { ctx: AppCtx }) {
  const p = ctx.state.passenger;
  if (!p) return null;
  const next = p.nextFormation;
  const pending =
    next === 'standard' ? 'Standardreihung' : next ? `„${next.name}“` : null;
  return (
    <p className="template-current" data-testid="template-current">
      Personenzug: {p.formation ? `„${p.formation.name}“` : 'Standardreihung'}
      {pending && ` · ab nächstem Umlauf ${pending}`}
      <button
        disabled={!p.formation && !next}
        onClick={() =>
          ctx.command({
            type: 'assignTrainFormation',
            service: 'passenger',
            formation: null,
          })
        }
      >
        Standardreihung
      </button>
    </p>
  );
}

function TemplateList(props: ReturnType<typeof useTemplates>) {
  const { templates, selected, setSelected, update } = props;
  const add = () => {
    const t = newTemplate(templates);
    update([...templates, t]);
    setSelected(t.id);
  };
  return (
    <nav className="template-list" aria-label="Zugvorlagen">
      {templates.map((t) => (
        <button
          key={t.id}
          aria-current={t.id === selected ? 'true' : undefined}
          onClick={() => setSelected(t.id)}
        >
          {t.name || 'Ohne Namen'}
        </button>
      ))}
      <button onClick={add}>Neue Vorlage</button>
    </nav>
  );
}

function Footer(props: ReturnType<typeof useTemplates>) {
  const { templates, selected, setSelected, update, save, saved } = props;
  const remove = () => {
    const rest = templates.filter((t) => t.id !== selected);
    update(rest);
    setSelected(rest[0]?.id ?? null);
  };
  return (
    <div className="template-footer">
      <button onClick={save} disabled={saved}>
        Speichern
      </button>
      <button onClick={remove} disabled={!selected}>
        Vorlage löschen
      </button>
      <small>{saved ? 'Gespeichert' : 'Nicht gespeichert'}</small>
    </div>
  );
}

function assignTemplate(ctx: AppCtx, service: ServiceId, t: TrainTemplate) {
  ctx.command({
    type: 'assignTrainFormation',
    service,
    formation: formationOf(t),
  });
}

function TemplatesBody({
  ctx,
  store,
}: {
  ctx: AppCtx;
  store: ReturnType<typeof useTemplates>;
}) {
  const template = store.templates.find((t) => t.id === store.selected);
  const change = (t: TrainTemplate) =>
    store.update(store.templates.map((x) => (x.id === t.id ? t : x)));
  const assign = (service: ServiceId) =>
    template && assignTemplate(ctx, service, template);
  return (
    <div className="template-layout">
      <TemplateList {...store} />
      {template ? (
        <TemplateEditor
          state={ctx.state}
          template={template}
          onChange={change}
          onAssign={assign}
        />
      ) : (
        <p>Noch keine Vorlage. „Neue Vorlage“ legt eine an.</p>
      )}
    </div>
  );
}

export function TrainTemplatesDialog({ ctx }: { ctx: AppCtx }) {
  const store = useTemplates();
  const { serviceDialog, setServiceDialog } = ctx.ui.panels;
  if (serviceDialog !== 'templates') return null;
  return (
    <Dialog
      label="Zugvorlagen"
      title="Zugvorlagen (Dev)"
      size="large"
      belowHeader
      className="train-templates-dialog"
      onClose={() => setServiceDialog(null)}
    >
      <Current ctx={ctx} />
      <TemplatesBody ctx={ctx} store={store} />
      <Footer {...store} />
    </Dialog>
  );
}
