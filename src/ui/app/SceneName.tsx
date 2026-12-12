import { RailwayBadge } from '../common/RailwayBadge';
import { useCallback, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { currentScene } from './scene';
import { SceneMenu } from './SceneMenu';

function SceneSwitch() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        className="scene-switch"
        aria-label="Szene wechseln"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      />
      {open && <SceneMenu onClose={close} />}
    </>
  );
}

export function SceneName() {
  const scene = currentScene();
  return (
    <div className="scene-name" aria-label={`Betriebsstelle ${scene.name}`}>
      <RailwayBadge />
      <b>
        {scene.name}
        {__TEST_LEVELS__ && <ChevronDown size={13} aria-hidden />}
      </b>
      <small>{scene.kind}</small>
      {__TEST_LEVELS__ && <SceneSwitch />}
    </div>
  );
}
