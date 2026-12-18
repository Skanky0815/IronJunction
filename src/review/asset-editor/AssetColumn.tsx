import { PanelLeftClose, PanelLeftOpen, PanelRightOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEditor } from './editor-context';
import { CATEGORIES } from './editor-assets';
import { AssetSection } from './AssetSection';
import { PartsPanel } from './PartsPanel';
import { StatePanel } from './StatePanel';
import { AnchorPanel } from './AnchorPanel';

export function Accordion(props: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="accordion" open={props.open}>
      <summary>{props.title}</summary>
      <div className="accordion-body">{props.children}</div>
    </details>
  );
}

export function Rail(props: {
  side: 'left' | 'right';
  label: string;
  onOpen: () => void;
}) {
  const Icon = props.side === 'left' ? PanelLeftOpen : PanelRightOpen;
  return (
    <aside className={`editor-rail ${props.side}`}>
      <button
        type="button"
        className="icon"
        aria-label={props.label}
        title={props.label}
        onClick={props.onOpen}
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    </aside>
  );
}

function ColumnHead() {
  const { asset, view } = useEditor();
  const category = CATEGORIES.find((c) => c.id === asset.category)?.label ?? '';
  return (
    <div className="column-head">
      <div>
        <span className="eyebrow">ASSET · {category.toUpperCase()}</span>
        <strong>{asset.mark}</strong>
        <code>{asset.id}</code>
      </div>
      <button
        type="button"
        className="icon"
        aria-label="Asset-Spalte einklappen"
        onClick={() => view.set({ left: false })}
      >
        <PanelLeftClose size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function AssetColumn() {
  const { view } = useEditor();
  if (!view.options.left)
    return (
      <Rail
        side="left"
        label="Asset-Spalte öffnen"
        onOpen={() => view.set({ left: true })}
      />
    );
  return (
    <aside className="editor-column left" aria-label="Asset und Bauteile">
      <ColumnHead />
      <Accordion title="Asset" open>
        <AssetSection />
      </Accordion>
      <Accordion title="Bauteile" open>
        <PartsPanel />
      </Accordion>
      <Accordion title="Zustand & Animation">
        <StatePanel />
      </Accordion>
      <Accordion title="Anker">
        <AnchorPanel />
      </Accordion>
    </aside>
  );
}
