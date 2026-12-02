import { useState } from 'react';
import { VehiclePortrait } from '../VehiclePortrait';
import type { CatalogEntry, Fact } from './catalog-entries';

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="catalog-facts">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function VariantSwitch({
  labels,
  value,
  onChange,
}: {
  labels: string[];
  value: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="catalog-variants" role="radiogroup" aria-label="Variante">
      {labels.map((label, i) => (
        <button
          key={label}
          role="radio"
          aria-checked={value === i}
          onClick={() => onChange(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function CatalogDetail({ entry }: { entry: CatalogEntry }) {
  const [variant, setVariant] = useState(0);
  const chosen = entry.variants?.[variant];
  return (
    <article className="catalog-detail" aria-label={entry.title}>
      <span className="type-pill">{entry.subtitle.toUpperCase()}</span>
      <h3>{entry.title}</h3>
      <VehiclePortrait
        vehicle={{ ...entry.portrait, brakeCab: chosen?.brakeCab }}
      />
      <p className="catalog-info">{entry.info}</p>
      {entry.variants && (
        <VariantSwitch
          labels={entry.variants.map((v) => v.label)}
          value={variant}
          onChange={setVariant}
        />
      )}
      <Facts facts={chosen?.facts ?? entry.facts} />
    </article>
  );
}
