import { requestedTestLevel } from '../../test-levels/requested';
import { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  MapPinned,
  Library,
  Play,
  Plus,
  Save,
  Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AppCtx } from '../app/derive';
import { hasSavedGame } from './menu-actions';

export type MenuChoice =
  | 'resume'
  | 'new'
  | 'load'
  | 'save'
  | 'options'
  | 'handbook'
  | 'stations'
  | 'catalog';

type Entry = [MenuChoice, string, LucideIcon];
const ENTRIES: Entry[] = [
  ['resume', 'Fortsetzen', Play],
  ['new', 'Neues Spiel', Plus],
  ['load', 'Laden', Download],
  ['save', 'Speichern', Save],
  ['catalog', 'Fahrzeugkatalog', Library],
  ['options', 'Optionen', Settings],
  ['handbook', 'Handbuch', BookOpen],
  ['stations', 'Stationsauswahl', MapPinned],
];

function useSaveExists(ctx: AppCtx) {
  const [exists, setExists] = useState(false);
  const mark = ctx.ui.menu.savedMark;
  useEffect(() => {
    void hasSavedGame().then(setExists);
  }, [mark]);
  return exists;
}

function MenuButton({
  entry: [id, label, Icon],
  first,
  disabled,
  onChoose,
}: {
  entry: Entry;
  first: boolean;
  disabled: boolean;
  onChoose: (choice: MenuChoice) => void;
}) {
  return (
    <button
      type="button"
      className={first ? 'primary' : 'secondary'}
      disabled={disabled}
      autoFocus={first}
      onClick={() => onChoose(id)}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </button>
  );
}

export function MenuButtons({
  ctx,
  onChoose,
}: {
  ctx: AppCtx;
  onChoose: (choice: MenuChoice) => void;
}) {
  const pause = ctx.ui.menu.menu === 'pause';
  const saved = useSaveExists(ctx);
  const shown = ENTRIES.filter(([id]) =>
    requestedTestLevel() === 'kleinwalde'
      ? !['new', 'load', 'save'].includes(id)
      : pause || (id !== 'resume' && id !== 'save'),
  );
  return (
    <div className="menu-buttons">
      {shown.map((entry, i) => (
        <MenuButton
          key={entry[0]}
          entry={entry}
          first={i === 0}
          disabled={entry[0] === 'load' && !saved}
          onChoose={onChoose}
        />
      ))}
    </div>
  );
}
