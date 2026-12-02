export type TabItem<T extends string> = readonly [T, string];

export function Tabs<T extends string>({
  label,
  items,
  value,
  onChange,
  className = '',
}: {
  label: string;
  items: readonly TabItem<T>[];
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={`tabs ${className}`} role="tablist" aria-label={label}>
      {items.map(([id, title]) => (
        <button
          key={id}
          type="button"
          className="tab"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
        >
          {title}
        </button>
      ))}
    </div>
  );
}
