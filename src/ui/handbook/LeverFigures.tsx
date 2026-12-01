import type { Switch } from '../../shared/types';
import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import { TurnoutDiagram } from '../TurnoutDiagram';
import { WeichenLantern } from '../WeichenLantern';

function exampleSwitch(active: 'gerade' | 'abzweig'): Switch {
  return {
    id: 'W01',
    nodeId: '',
    stem: 'stamm',
    branches: ['gerade', 'abzweig'],
    active,
  };
}

function Lever({
  reversed,
  caption,
  color,
}: {
  reversed: boolean;
  caption: string;
  color: string;
}) {
  return (
    <figure className="hb-figure hb-lever">
      <div className="hb-lever-frame">
        <MechanicalLeverGraphic color={color} reversed={reversed} />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function LeverFigures() {
  return (
    <div className="hb-figures">
      <Lever
        reversed={false}
        color="#426778"
        caption="Weichenhebel · Grundstellung (+)"
      />
      <Lever reversed color="#426778" caption="Weichenhebel · umgelegt (−)" />
      <Lever
        reversed
        color="#a14f3a"
        caption="Signalhebel · Fahrt angefordert"
      />
    </div>
  );
}

export function TurnoutFigures() {
  return (
    <div className="hb-figures">
      {(['gerade', 'abzweig'] as const).map((active) => (
        <figure key={active} className="hb-figure">
          <TurnoutDiagram sw={exampleSwitch(active)} side={-1} locked={false} />
          <figcaption>
            {active === 'gerade' ? '+ gerader Strang' : '− Abzweig'}
          </figcaption>
        </figure>
      ))}
      <figure className="hb-figure">
        <WeichenLantern reversed={false} side={1} />
        <figcaption>Weichenlaterne · gerade</figcaption>
      </figure>
      <figure className="hb-figure">
        <WeichenLantern reversed side={1} />
        <figcaption>Weichenlaterne · Abzweig</figcaption>
      </figure>
    </div>
  );
}
