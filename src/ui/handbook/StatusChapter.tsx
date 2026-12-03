import { STATUS, STATUS_INTRO } from './status-content';

export function StatusChapter() {
  return (
    <div data-testid="handbook-status">
      <p>{STATUS_INTRO}</p>
      {STATUS.map((topic) => (
        <section key={topic.title}>
          <h3>{topic.title}</h3>
          <ul>
            {topic.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
