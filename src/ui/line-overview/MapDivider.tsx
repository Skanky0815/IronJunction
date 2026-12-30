import { ChevronLeft } from 'lucide-react';

export type MapSwitch = { hidden: boolean; toggle: () => void };

export function MapDivider({ hidden, toggle }: MapSwitch) {
  const label = hidden ? 'Karte einblenden' : 'Karte ausblenden';
  return (
    <button
      className={`line-divider ${hidden ? 'is-closed' : ''}`}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <ChevronLeft size={18} aria-hidden="true" />
    </button>
  );
}
