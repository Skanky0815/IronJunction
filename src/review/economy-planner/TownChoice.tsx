import { setTown } from './draft';
import type { Site } from './model';
import { NEED_IDS } from '../../shared/needs';
import { TOWN_SIZES, TOWNS, type TownSize } from '../../shared/towns';
import type { Planner } from './use-planner';

type Props = { planner: Planner; site: Site; size: TownSize };

function SizeSelect({ planner, site, size }: Props) {
  return (
    <label>
      Größe
      <select
        value={size}
        onChange={(e) => {
          const next = TOWN_SIZES.find((t) => t === e.target.value);
          if (next) planner.update((d) => setTown(d, site.id, next));
        }}
      >
        {TOWN_SIZES.map((t) => (
          <option key={t} value={t}>
            {TOWNS[t].name} · {TOWNS[t].residents}
          </option>
        ))}
      </select>
    </label>
  );
}

function ResetNeeds({ planner, site, size }: Props) {
  const { needs } = TOWNS[size];
  const changed = NEED_IDS.some(
    (n) => site.inputs.find((p) => p.id === n)?.amount !== needs[n],
  );
  if (!changed) return null;
  return (
    <button onClick={() => planner.update((d) => setTown(d, site.id, size))}>
      Richtwerte übernehmen
    </button>
  );
}

export function TownChoice(props: { planner: Planner; site: Site }) {
  const size = props.site.town;
  if (!size) return null;
  return (
    <>
      <SizeSelect {...props} size={size} />
      <p className="note">
        Spielwerte je Tag, auf volle Wagen abgestimmt. Eine echte Stadt dieser
        Größe brauchte teils deutlich mehr.
      </p>
      <ResetNeeds {...props} size={size} />
    </>
  );
}
