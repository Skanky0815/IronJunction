import { menu } from '../../levels/kleinwalde/menu';
import { CHARACTERS } from '../../shared/characters';
import { portraitOf } from '../../ui/radio/portraits';

const guide = 'albrecht-von-hagen';

export function AlbrechtQuote({ children }: { children: string }) {
  return (
    <figure className="shift-guide">
      <img src={portraitOf(guide)} alt="" width="66" height="84" />
      <div>
        <strong>
          {CHARACTERS[guide].name} · {CHARACTERS[guide].role}
        </strong>
        <blockquote>„{children}“</blockquote>
      </div>
    </figure>
  );
}

export function TutorialLink() {
  return (
    <a
      className="shift-tutorial"
      href={'./spiel.html?station=kleinwalde&tutorial=' + menu.tutorial.id}
    >
      Mit Albrecht üben
    </a>
  );
}
