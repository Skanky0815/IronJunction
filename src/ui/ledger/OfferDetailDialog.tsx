import type { Railway } from '../../shared/railways';
import { Dialog } from '../common/Dialog';
import { CatalogDetail } from '../catalog/CatalogDetail';
import type { CatalogEntry } from '../catalog/catalog-entries';
import { catalogEntries } from '../catalog/catalog-source';

function shows(entry: CatalogEntry, model: string) {
  return (
    entry.portrait.model === model ||
    !!entry.variants?.some((v) => v.portrait.model === model)
  );
}

export function offerEntry(model: string): CatalogEntry | null {
  const all = catalogEntries().flatMap((e) => [e, ...(e.members ?? [])]);
  return all.find((e) => shows(e, model)) ?? null;
}

type DetailProps = {
  model: string;
  administration?: Railway;
  onClose: () => void;
};
export function OfferDetailDialog({
  model,
  administration,
  onClose,
}: DetailProps) {
  const entry = offerEntry(model);
  return (
    <Dialog
      label="Fahrzeugdetails"
      title="Fahrzeugdetails"
      size="medium"
      className="offer-detail"
      onClose={onClose}
    >
      {entry ? (
        <CatalogDetail
          compact
          entry={entry}
          query={model}
          administration={administration}
        />
      ) : (
        <p className="subtle">
          Für dieses Fahrzeug gibt es noch keine Details.
        </p>
      )}
    </Dialog>
  );
}
