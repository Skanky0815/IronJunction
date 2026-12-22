import type { Railway } from '../../shared/railways';
import { CatalogDetail } from './CatalogDetail';
import type { CatalogEntry } from './catalog-entries';
import type { catalogSelection } from './selection';
import { memberLabel } from './wagon-presentation';

type FamilyProps = {
  entry: CatalogEntry;
  administration?: Railway;
  selected: ReturnType<typeof catalogSelection>;
  choose: (member: string, variant?: string) => void;
};
export function FamilyCatalogDetail({
  entry,
  selected,
  choose,
  administration,
}: FamilyProps) {
  const { member, variant } = selected;
  return (
    <div className="catalog-family">
      <MemberPicker entry={entry} selected={selected} choose={choose} />
      <CatalogDetail
        administration={administration}
        key={member.id}
        entry={member}
        variantId={variant?.id}
        onVariant={(id) => choose(member.id, id)}
      />
    </div>
  );
}

function MemberPicker({ entry, selected, choose }: FamilyProps) {
  const { member } = selected;
  if (!entry.members || entry.members.length < 2) return null;
  return (
    <label className="catalog-bauart">
      Bauart
      <select
        aria-label="Bauart"
        value={member.id}
        onChange={(e) => choose(e.target.value)}
      >
        {entry.members.map((m) => (
          <option key={m.id} value={m.id}>
            {memberLabel(m.portrait.model) ?? m.subtitle}
          </option>
        ))}
      </select>
    </label>
  );
}
