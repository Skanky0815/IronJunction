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
  request?: number;
  onPicked: (update: (draft: ShuntStep[]) => ShuntStep[]) => void;
};

function useEndOnUnmount(ctx: AppCtx) {
  const { setMode, setPicker } = ctx.ui.nav;
  useEffect(
    () => () => {
      setPicker(null);
      setMode((m) => (m === 'pick' ? 'select' : m));
    },
    [setMode, setPicker],
  );
}

function useMapPicker({ ctx, loco, draft, onPicked }: Props) {
  const { setMode, setPicker } = ctx.ui.nav;
  const active = ctx.ui.nav.mode === 'pick';
  const latest = useRef<GameState>(ctx.state);
  const plan = useRef(draft);
  useEffect(() => {
    latest.current = ctx.state;
    plan.current = draft;
  });
  useEndOnUnmount(ctx);
  const add = (p: MapPick) =>
    onPicked((d) => {
      const step = pickStep(latest.current, loco, d, p);
      return step ? [...d, step] : d;
    });
  const preview = (p: MapPick) =>
    pickAction(latest.current, loco, plan.current, p);
  const toggle = () => {
    setPicker(active ? null : { pick: add, preview });
    setMode(active ? 'select' : 'pick');
  };
  const start = () => {
    setPicker({ pick: add, preview });
    setMode('pick');
  };
  return { active, toggle, start };
}

function useRequestedStart(request: number | undefined, start: () => void) {
  const begin = useRef(start);
  useEffect(() => {
    begin.current = start;
  });
  useEffect(() => {
    if (request) begin.current();
  }, [request]);
}

export function PickToggle(props: Props) {
  const { active, toggle, start } = useMapPicker(props);
  useRequestedStart(props.request, start);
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
