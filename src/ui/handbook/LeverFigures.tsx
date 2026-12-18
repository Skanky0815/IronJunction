import type { Switch } from '../../shared/types';
import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import { TurnoutDiagram } from '../TurnoutDiagram';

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
        <MechanicalLeverGraphic
          color={color}
          reversed={reversed}
          label={color === '#426778' ? '1' : 'A'}
        />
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
            {active === 'gerade'
              ? 'Beispiel · gerader Strang (+)'
              : 'Beispiel · Abzweig (−)'}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
