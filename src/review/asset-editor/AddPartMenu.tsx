import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useEditor } from './editor-context';
import { PART_LIBRARY } from '../../rendering/part-library';
import type { AddChoice } from './editor-add';

const CHOICES: [string, AddChoice][] = [
  ['Quader', { kind: 'box' }],
  ['Zylinder', { kind: 'cylinder' }],
];
const LINKS: [string, AddChoice][] = Object.entries(PART_LIBRARY).map(
  ([ref, entry]) => [`${entry.label} · ${entry.asset}`, { kind: 'link', ref }],
);

function MenuItems(props: {
  items: [string, AddChoice][];
  pick: (c: AddChoice) => void;
}) {
  return props.items.map(([label, choice]) => (
    <button
      key={label}
      type="button"
      role="menuitem"
      onClick={() => props.pick(choice)}
    >
      {label}
    </button>
  ));
}

export function AddPartMenu() {
  const { actions } = useEditor();
  const [open, setOpen] = useState(false);
  const pick = (choice: AddChoice) => {
    actions.add(choice);
    setOpen(false);
  };
  return (
    <div className="add-part">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={14} aria-hidden="true" /> Bauteil hinzufügen
      </button>
      {open && (
        <div className="menu" role="menu">
          <MenuItems items={CHOICES} pick={pick} />
          <span className="menu-label">Aus anderen Assets (verknüpft)</span>
          <MenuItems items={LINKS} pick={pick} />
        </div>
      )}
    </div>
  );
}
