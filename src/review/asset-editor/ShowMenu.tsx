import { Eye } from 'lucide-react';
import { useState } from 'react';
import { useEditor } from './editor-context';

const ITEMS = [
  ['anchors', 'Anker'],
  ['highlight', 'Auswahl hervorheben'],
  ['template', 'Vorlage'],
] as const;

export function ShowMenu() {
  const { view } = useEditor();
  const [open, setOpen] = useState(false);
  return (
    <div className="show-menu">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Eye size={14} aria-hidden="true" /> Einblenden
      </button>
      {open && (
        <div className="menu" role="menu">
          {ITEMS.map(([key, label]) => (
            <label
              key={key}
              role="menuitemcheckbox"
              aria-checked={view.options[key]}
            >
              <input
                type="checkbox"
                checked={view.options[key]}
                onChange={() => view.set({ [key]: !view.options[key] })}
              />
              {label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
