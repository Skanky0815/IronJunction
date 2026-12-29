import { useState } from 'react';
import village from '../../rendering/assets/promotion/dorfplatz.webp';
import harbour from '../../rendering/assets/promotion/abendhafen.webp';
import night from '../../rendering/assets/promotion/abenddorf.webp';

const views = [
  {
    place: 'Kleinwalde',
    time: '16:00',
    image: village,
    alt: 'Die Dorfkirche von Kleinwalde mit Brunnen und Feldern bei Nachmittagssonne.',
  },
  {
    place: 'Westhafen',
    time: '17:45',
    image: harbour,
    alt: 'Der Dampfer am Kai von Westhafen im warmen Abendlicht.',
  },
  {
    place: 'Kleinwalde',
    time: '19:51',
    image: night,
    alt: 'Laternen leuchten auf dem Dorfplatz von Kleinwalde in der Dämmerung.',
  },
];

type View = (typeof views)[number];

function ViewSelector({
  view,
  select,
}: {
  view: View;
  select: (view: View) => void;
}) {
  return (
    <div role="group" aria-label="Ort und Uhrzeit der Aufnahme">
      {views.map((v) => (
        <button
          key={v.time}
          type="button"
          aria-pressed={v === view}
          onClick={() => select(v)}
        >
          <time>{v.time}</time>
          {v.place}
        </button>
      ))}
    </div>
  );
}

export function ShiftViews() {
  const [view, select] = useState(views[1]);
  return (
    <figure className="shift-views">
      <img
        className="shift-photo"
        src={view.image}
        width="1200"
        height="630"
        loading="lazy"
        decoding="async"
        alt={view.alt}
      />
      <ViewSelector view={view} select={select} />
    </figure>
  );
}
