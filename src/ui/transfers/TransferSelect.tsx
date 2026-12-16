import type { ComponentProps } from 'react';
import { ChevronDown } from 'lucide-react';
import './transfer-fields.css';

export function TransferSelect(props: ComponentProps<'select'>) {
  return (
    <span className="transfer-select">
      <select {...props} />
      <ChevronDown size={16} aria-hidden="true" />
    </span>
  );
}
