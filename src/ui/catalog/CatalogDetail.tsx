import { GoodsBadge } from '../common/WagonGoods';
import { CommodityIcon, loadSymbol } from '../common/CommodityIcon';
import { railways, type Railway } from '../../shared/railways';
import { useEffect, useState } from 'react';
import { VehiclePortrait } from '../VehiclePortrait';
import type { CatalogEntry, Fact } from './catalog-entries';
import { VariantButtons } from '../common/VariantButtons';

function CompactGoods({ goods }: { goods: NonNullable<Fact[2]> }) {
  return (
    <span className="catalog-goods">
      {goods.map(({ id, limit }) => (
        <span key={id}>
          {['Reisende', 'Zugführer', 'Reisegepäck'].includes(id) ? (
            id
          ) : (
            <GoodsBadge id={id} size={20} />
          )}
          {limit}
        </span>
      ))}
    </span>
  );
}

export function Facts({
  facts,
  compact,
}: {
  facts: Fact[];
  compact?: boolean;
}) {
  return (
    <dl className="catalog-facts">
      {facts.map(([label, value, goods]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {compact && goods ? (
              <CompactGoods goods={goods} />
            ) : (
              (goods?.map(({ id, text }, index) => (
                <span key={id}>
                  {index > 0 && ', '}
                  {loadSymbol(id) && <CommodityIcon id={id} />}
                  {text}
                </span>
              )) ?? value)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function useVariant(entry: CatalogEntry, query: string) {
  const q = query.trim().toLocaleLowerCase('de');
  const requested =
    entry.variants?.findIndex(
      (v) =>
        v.id.toLocaleLowerCase('de') === q ||
        (entry.id === 'x' && v.label.toLocaleLowerCase('de') === q) ||
        v.portrait.model.toLocaleLowerCase('de') === q,
    ) ?? -1;
  const [variant, setVariant] = useState(0);
  useEffect(() => {
    if (requested >= 0) setVariant(requested);
  }, [requested]);
  return [variant, setVariant] as const;
}

type Props = {
  compact?: boolean;
  entry: CatalogEntry;
  query?: string;
  administration?: Railway;
};
export function CatalogDetail(props: Props) {
  const { entry, query = '', administration, compact } = props;
  const [variant, setVariant] = useVariant(entry, query);
  const chosen = entry.variants?.[variant];
  const vehicle = {
    ...(chosen?.portrait ?? entry.portrait),
    brakeCab: chosen?.brakeCab,
    administration,
  };
  return (
    <article className="catalog-detail" aria-label={entry.title}>
      <span className="type-pill">{entry.subtitle.toUpperCase()}</span>
      <h3>
        {entry.title}
        {administration && ' · ' + railways[administration]}
      </h3>
      <VehiclePortrait vehicle={vehicle} />
      <p className="catalog-info">{chosen?.info ?? entry.info}</p>
      {entry.variants && (
        <VariantButtons
          labels={entry.variants.map((v) => v.label)}
          value={variant}
          onChange={setVariant}
        />
      )}
      <Facts facts={chosen?.facts ?? entry.facts} compact={compact} />
    </article>
  );
}
