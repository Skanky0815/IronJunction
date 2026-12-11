import type { GameState, ServiceId } from '../../shared/types';
import { SERVICES, SERVICE_NAMES } from '../../simulation/train-services';
import { formationIssues } from '../../simulation/service-formation';
import { formationOf, type TrainTemplate } from './train-template-store';

type Props = {
  state: GameState;
  template: TrainTemplate;
  onChange: (t: TrainTemplate) => void;
  onAssign: (service: ServiceId) => void;
};

function ServiceRow(p: Props & { service: ServiceId }) {
  const released = p.template.services.includes(p.service);
  const issues = formationIssues(p.state, p.service, formationOf(p.template));
  const reason = !released ? 'Nicht freigegeben.' : (issues[0] ?? null);
  const toggle = () =>
    p.onChange({
      ...p.template,
      services: released
        ? p.template.services.filter((x) => x !== p.service)
        : [...p.template.services, p.service],
    });
  return (
    <li className="template-service">
      <label>
        <input type="checkbox" checked={released} onChange={toggle} />
        {SERVICE_NAMES[p.service]}
      </label>
      <small role={reason && released ? 'alert' : undefined}>
        {reason ?? 'Geeignet.'}
      </small>
      <button
        disabled={!!reason}
        title={reason ?? undefined}
        onClick={() => p.onAssign(p.service)}
      >
        Zuweisen
      </button>
    </li>
  );
}

export function TemplateServices(p: Props) {
  return (
    <fieldset className="template-services">
      <legend>Freigegebene Leistungen</legend>
      <ul>
        {SERVICES.map((service) => (
          <ServiceRow key={service} {...p} service={service} />
        ))}
      </ul>
    </fieldset>
  );
}
