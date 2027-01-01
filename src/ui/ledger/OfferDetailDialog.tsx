import { regionalEntry } from '../catalog/wagon-entries';
import type { Railway } from '../../shared/railways';
import type { Offer } from '../../simulation/procurement';
import { Dialog } from '../common/Dialog';
import { VariantButtons } from '../common/VariantButtons';
import { CatalogDetail } from '../catalog/CatalogDetail';
import { catalogEntries } from '../catalog/catalog-source';
import { offerVariant } from './offer-families';

export function offerEntry(model: string) {
  return (
    catalogEntries().find(
      (e) =>
        e.portrait.model === model ||
        e.variants?.some((v) => v.portrait.model === model),
    ) ?? null
  );
}

type DetailProps = {
  children: React.ReactNode;
  model: string;
  administration?: Railway;
  choices: Offer[];
  onChange: (offer: Offer) => void;
  onClose: () => void;
};
export function OfferDetailDialog(props: DetailProps) {
  const { model, administration, choices, onChange, onClose, children } = props;
  return (
    <Dialog
      label="Fahrzeugdetails"
      title="Fahrzeugdetails"
      size="medium"
      className="offer-detail"
      onClose={onClose}
    >
      {choices.length > 1 && (
        <VariantButtons
          labels={choices.map(offerVariant)}
          value={choices.findIndex((o) => o.model === model)}
          onChange={(i) => onChange(choices[i])}
        />
      )}
      <OfferCard model={model} administration={administration} />
      {children}
    </Dialog>
  );
}

function OfferCard({
  model,
  administration,
}: Pick<DetailProps, 'model' | 'administration'>) {
  const entry = offerEntry(model);
  const selected = entry?.variants?.find((v) => v.portrait.model === model);
  return entry ? (
    <CatalogDetail
      compact
      entry={regionalEntry(entry, administration)}
      variantId={selected?.id}
      administration={administration}
    />
  ) : (
    <p className="subtle">Für dieses Fahrzeug gibt es noch keine Details.</p>
  );
}
