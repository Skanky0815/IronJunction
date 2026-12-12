import type { Railway } from '../../shared/railways';
import { useEffect, useState } from 'react';
import { CatalogDetail } from './CatalogDetail';
import type { CatalogEntry } from './catalog-entries';
import { matchingCatalogMember } from './catalog-families';
type FamilyProps = {
  entry: CatalogEntry;
  administration?: Railway;
  query: string;
};
export function FamilyCatalogDetail({
  entry,
  query,
  administration,
}: FamilyProps) {
  const requested = matchingCatalogMember(entry, query)?.id;
  const [id, setId] = useState(requested ?? entry.members?.[0]?.id ?? entry.id);
  useEffect(() => {
    if (requested) setId(requested);
  }, [requested]);
  const chosen =
    entry.members?.find((m) => m.id === id) ?? entry.members?.[0] ?? entry;
  return (
    <div className="catalog-family">
      {entry.members && (
        <FamilyChoice
          members={entry.members}
          value={chosen.id}
          onChange={setId}
        />
      )}
      <CatalogDetail
        administration={administration}
        key={chosen.id}
        entry={chosen}
        query={query}
      />
    </div>
  );
}

function FamilyChoice({
  members,
  value,
  onChange,
}: {
  members: CatalogEntry[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="catalog-bauart">
      Bauart
      <select
        aria-label="Bauart"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.title} · {m.subtitle}
          </option>
        ))}
      </select>
    </label>
  );
}
