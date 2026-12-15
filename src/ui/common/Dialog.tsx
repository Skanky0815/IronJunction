import { X } from 'lucide-react';
import type { ReactNode } from 'react';

type DialogProps = {
  label: string;
  title: ReactNode;
  size: 'medium' | 'large';
  className?: string;
  onClose: () => void;
  toolbar?: ReactNode;
  overlay?: ReactNode;
  belowHeader?: boolean;
  children: ReactNode;
};

function DialogHeader({ label, title, onClose }: DialogProps) {
  return (
    <header className="app-dialog-header">
      <h2>{title}</h2>
      <button
        autoFocus
        className="icon-button"
        data-shortcut="close"
        aria-keyshortcuts="Escape"
        aria-label={`${label} schließen`}
        onClick={onClose}
      >
        <X size={20} />
      </button>
    </header>
  );
}

export function Dialog(props: DialogProps) {
  const { label, size, className = '', onClose, toolbar, overlay } = props;
  return (
    <div
      className={`modal-backdrop ${props.belowHeader ? 'below-header' : ''}`}
      onClick={onClose}
    >
      <section
        className={`app-dialog app-dialog-${size} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          e.stopPropagation();
          onClose();
        }}
      >
        <DialogHeader {...props} />
        {toolbar && <div className="app-dialog-toolbar">{toolbar}</div>}
        <div className="app-dialog-body">{props.children}</div>
        {overlay}
      </section>
    </div>
  );
}
