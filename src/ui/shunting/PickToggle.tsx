import { useEffect, useRef } from 'react';
import { Crosshair } from 'lucide-react';
import type { GameState, ShuntStep } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import type { MapPick } from '../../rendering/world-view-types';
import { pickStep } from './shunting-options';
import { pickAction } from './pick-action';

type Props = {
  ctx: AppCtx;
  loco: string;
  draft: ShuntStep[];
  onPicked: (update: (draft: ShuntStep[]) => ShuntStep[]) => void;
};

function useMapPicker({ ctx, loco, draft, onPicked }: Props) {
  const { setMode, setPicker } = ctx.ui.nav;
  const active = ctx.ui.nav.mode === 'pick';
  const latest = useRef<GameState>(ctx.state);
  const plan = useRef(draft);
  useEffect(() => {
    latest.current = ctx.state;
    plan.current = draft;
  });
  useEffect(
    () => () => {
      setPicker(null);
      setMode((m) => (m === 'pick' ? 'select' : m));
    },
    [setMode, setPicker],
  );
  const add = (p: MapPick) =>
    onPicked((d) => {
      const step = pickStep(latest.current, loco, d, p);
      return step ? [...d, step] : d;
    });
  const toggle = () => {
    const preview = (p: MapPick) =>
      pickAction(latest.current, loco, plan.current, p);
    setPicker(active ? null : { pick: add, preview });
    setMode(active ? 'select' : 'pick');
  };
  return { active, toggle };
}

export function PickToggle(props: Props) {
  const { active, toggle } = useMapPicker(props);
  return (
    <button
      type="button"
      className={`secondary compact pick-toggle ${active ? 'active' : ''}`}
      aria-pressed={active}
      onClick={toggle}
    >
      <Crosshair size={14} />
      {active ? 'Kartenwahl beenden' : 'Auf der Karte wählen'}
    </button>
  );
}
