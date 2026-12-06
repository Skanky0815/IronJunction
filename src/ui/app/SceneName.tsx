import { ChevronDown } from 'lucide-react';
import { testLevelTitles } from '../../test-levels/catalog';
import { requestedTestLevel } from '../../test-levels/requested';
import { currentScene } from './scene';

function openScene(level: string) {
  const params = new URLSearchParams(window.location.search);
  if (level) params.set('testebene', level);
  else params.delete('testebene');
  const query = params.toString();
  window.location.assign(`spiel.html${query ? `?${query}` : ''}`);
}

function SceneSwitch() {
  return (
    <select
      className="scene-switch"
      aria-label="Szene wechseln"
      value={requestedTestLevel() ?? ''}
      onChange={(e) => openScene(e.target.value)}
    >
      <option value="">Falkenried · Rangierbahnhof</option>
      {testLevelTitles().map(([id, title]) => (
        <option key={id} value={id}>
          {title.name} · {title.kind}
        </option>
      ))}
    </select>
  );
}

export function SceneName() {
  const scene = currentScene();
  return (
    <div className="scene-name" aria-label={`Betriebsstelle ${scene.name}`}>
      <b>
        {scene.name}
        {__TEST_LEVELS__ && <ChevronDown size={13} aria-hidden />}
      </b>
      <small>{scene.kind}</small>
      {__TEST_LEVELS__ && <SceneSwitch />}
    </div>
  );
}
