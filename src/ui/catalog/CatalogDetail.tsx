import { GoodsBadge } from '../common/WagonGoods';
import { CommodityIcon, loadSymbol } from '../common/CommodityIcon';
import { railways, type Railway } from '../../shared/railways';
import { catalogSelection, administrationFacts } from './selection';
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

type Props = {
  compact?: boolean;
  entry: CatalogEntry;
  variantId?: string;
  onVariant?: (id: string) => void;
  administration?: Railway;
};
export function CatalogDetail(props: Props) {
  const { entry, administration, compact, variantId } = props;
  const { current, brakeCab, title, subtitle } = catalogSelection(
    entry,
    '',
    undefined,
    variantId,
  );
  const vehicle = { ...current.portrait, brakeCab, administration };
  const loco = vehicle.kind === 'locomotive';
  const facts = loco
    ? current.facts
    : administrationFacts(current.facts, administration);
  return (
    <article className="catalog-detail" aria-label={title}>
      <span className="type-pill">
        {loco ? subtitle.toUpperCase() : subtitle}
      </span>
      <h3>
        {title}
        {loco && administration && ' · ' + railways[administration]}
      </h3>
      <VehiclePortrait vehicle={vehicle} caption={loco} />
      <p className="catalog-info">{current.info}</p>
      <Variants {...props} />
      <Facts facts={facts} compact={compact} />
    </article>
  );
}

function Variants({ entry, onVariant, variantId }: Props) {
  const variants = entry.variants;
  if (!variants || !onVariant) return null;
  return (
    <VariantButtons
      labels={variants.map((v) => v.label)}
      value={variants.findIndex((v) => v.id === variantId)}
      onChange={(i) => onVariant(variants[i].id)}
    />
  );
}
