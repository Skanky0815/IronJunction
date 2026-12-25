import { developmentLevel, tutorialActive } from '../../test-levels/requested';
import { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  Library,
  Play,
  Plus,
  Save,
  Settings,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AppCtx } from '../app/derive';
import { linkedServer } from '../../application/linked-request';
import { hasSavedGame } from './menu-actions';

export type MenuChoice =
  | 'linked'
  | 'resume'
  | 'new'
  | 'load'
  | 'save'
  | 'options'
  | 'handbook'
  | 'catalog';

type Entry = [MenuChoice, string, LucideIcon];
const ENTRIES: Entry[] = [
  ['resume', 'Fortsetzen', Play],
  ['new', 'Neues Spiel', Plus],
  ['linked', 'Gemeinsam spielen', Users],
  ['load', 'Laden', Download],
  ['save', 'Speichern', Save],
  ['catalog', 'Fahrzeugkatalog', Library],
  ['options', 'Optionen', Settings],
  ['handbook', 'Handbuch', BookOpen],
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

function offered(ctx: AppCtx, id: MenuChoice, pause: boolean) {
  if (id === 'linked') return !!linkedServer();
  if (ctx.state.linked || tutorialActive() || developmentLevel())
    return !['load', 'save'].includes(id);
  return pause || (id !== 'resume' && id !== 'save');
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
  const shown = ENTRIES.filter(([id]) => offered(ctx, id, pause));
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
