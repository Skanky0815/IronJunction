import type { ReactNode } from 'react';

export type TabItem<T extends string> = readonly [T, string];

function TabButton({
  title,
  icon,
  selected,
  onSelect,
}: {
  title: string;
  icon: ReactNode;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className="tab"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
    >
      {icon}
      {title}
    </button>
  );
}

export function Tabs<T extends string>({
  label,
  items,
  value,
  onChange,
  className = '',
  icon,
}: {
  label: string;
  items: readonly TabItem<T>[];
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
  icon?: (value: T) => ReactNode;
}) {
  return (
    <div className={`tabs ${className}`} role="tablist" aria-label={label}>
      {items.map(([id, title]) => (
        <TabButton
          key={id}
          title={title}
          icon={icon?.(id)}
          selected={value === id}
          onSelect={() => onChange(id)}
        />
      ))}
    </div>
  );
}
