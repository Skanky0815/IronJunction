import { LeverBank } from './LeverBank';
import { useState } from 'react';
import { FrontSignalArtwork } from '../handbook/FrontSignalArtwork';
import { signalExamples, type SignalExample } from './signal-examples';

type SignalSwitchProps = {
  example: SignalExample;
  selected: number;
  onChange: (value: number) => void;
};

function SignalSwitch({ example, selected, onChange }: SignalSwitchProps) {
  return (
    <div
      className="landing-signal-switch"
      role="group"
      aria-label={`Signalstellung · ${example.title}`}
    >
      {example.states.map((state, index) => (
        <button
          key={state.label}
          type="button"
          aria-pressed={selected === index}
          onClick={() => onChange(index)}
        >
          {state.label}
        </button>
      ))}
    </div>
  );
}

function SignalCard({ example }: { example: SignalExample }) {
  const [selected, setSelected] = useState(0);
  const state = example.states[selected];
  return (
    <article className="landing-signal-card">
      <svg
        viewBox="0 0 170 160"
        role="img"
        aria-label={`${example.title} · ${state.caption}`}
      >
        <FrontSignalArtwork {...state.model} />
      </svg>
      <h3>{example.title}</h3>
      <p className="landing-signal-aspect" aria-live="polite">
        {state.caption}
      </p>
      <SignalSwitch
        example={example}
        selected={selected}
        onChange={setSelected}
      />
      <p className="landing-signal-description">{example.description}</p>
    </article>
  );
}

function SignalHeading() {
  return (
    <div className="landing-section-heading">
      <p className="landing-kicker">STELLWERK FALKENRIED WEST</p>
      <h2 id="signals-title">
        An der <em>Hebelbank</em>
      </h2>
      <p>
        Ein Zug aus Westhafen wartet vor Falkenried. Auf welches Gleis soll er
        einfahren? Mit der Kurbel am Blockapparat wechselst du bei freier
        Strecke zur Ausfahrt nach Westhafen.
      </p>
    </div>
  );
}

export function Signals() {
  return (
    <section
      id="signale"
      className="landing-signals landing-width"
      aria-labelledby="signals-title"
    >
      <SignalHeading />
      <LeverBank />
      <div className="landing-signal-grid">
        {signalExamples.map((example) => (
          <SignalCard key={example.title} example={example} />
        ))}
      </div>
    </section>
  );
}
