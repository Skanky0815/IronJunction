import { AlbrechtQuote } from './AlbrechtQuote';
import box from '../../rendering/assets/promotion/stellwerk.webp';
import { LeverBank } from './LeverBank';
import { useState } from 'react';
import { FrontSignalArtwork } from '../../ui/handbook/FrontSignalArtwork';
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
      <p className="landing-kicker">STELLWERKSDIENST</p>
      <h2 id="signals-title">
        An der <em>Hebelbank</em>
      </h2>
      <div className="landing-signal-intro">
        <img
          src={box}
          alt="Stellwerk Falkenried West an der Weichenstraße."
          width="1200"
          height="630"
          loading="lazy"
        />
        <AlbrechtQuote>
          Der Zug aus Westhafen soll auf Gleis zwei. Stellen Sie die Weiche und
          sichern Sie die Fahrstraße. Erst dann darf das Signal auf Fahrt.
        </AlbrechtQuote>
      </div>
      <p>
        Probiere es an der Hebelbank aus. Bei freier Strecke wechselst du mit
        der Kurbel zur Ausfahrt nach Westhafen.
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
