import { useChangeSound } from '../sound/useSounds';
import { releaseSignalReason } from '../../simulation/route-levers';
import { viaLabel } from '../../shared/level-interlocking';
import type { Command, GameState } from '../../shared/types';
import type { RouteOption } from '../../simulation/detected-routes';
import type { RoutePair } from './route-pairs';
import { RoutePairPlate } from './RoutePairPlate';
import {
  routeStart,
  routeSwitchAriaLabel,
  routeSwitchModel,
  routeSwitchTitle,
} from './route-switch-model';
import type { CatalogRoute, RouteSwitchModel } from './route-switch-model';

type Props = {
  state: GameState;
  pair: RoutePair;
  detected: ReturnType<
    typeof import('../../simulation/detected-routes').detectedRoutes
  >;
  command: (command: Command) => void;
  onNotice: (message: string) => void;
  onHover: (route: RouteOption | null) => void;
};
type Choice = { route: CatalogRoute; model: RouteSwitchModel };
type DirectionProps = {
  choice?: Choice;
  occupied: boolean;
  props: Props;
  position: string;
};
type HandleProps = { props: Props; forward?: Choice; backward?: Choice };

function choice(props: Props, route: CatalogRoute): Choice {
  const { state, detected } = props;
  const model = routeSwitchModel(state, route, detected);
  const short = route.shuntRoute;
  if (!short || model.existing || model.active) return { route, model };
  const shunt = routeSwitchModel(state, short, detected);
  const waiting = state.consists.some(
    (c) =>
      c.movementMode === 'shunt' && c.signalWait?.signalId === short.signalId,
  );
  if (
    shunt.existing ||
    shunt.active ||
    (shunt.current && (waiting || (model.reason && !shunt.reason)))
  )
    return { route: short, model: shunt };
  return { route, model };
}

function choices(props: Props) {
  const { forward, backward } = props.pair;
  return [choice(props, forward), backward && choice(props, backward)] as const;
}

function lockChoice(props: Props, { route, model }: Choice) {
  props.command({
    type: 'lockDetectedRoute',
    signalId: route.signalId,
    expectedEdgeId: route.edgeId,
  });
  if (model.hint) props.onNotice(model.hint);
}

function directionIdentity(props: Props, { route, model }: Choice) {
  return {
    'aria-label':
      model.existing || model.active
        ? `${routeStart(props.state.network, route)} eingerastet`
        : routeSwitchAriaLabel(props.state, route, model),
    title: routeSwitchTitle(props.state, route, model),
    'data-testid': model.current
      ? `detected-route-${route.signalId}`
      : `route-option-${route.signalId}-${route.edgeId}`,
  };
}

function DirectionButton({
  choice,
  occupied,
  props,
  position,
}: DirectionProps) {
  if (!choice) return <button disabled aria-label="Keine Gegenfahrstraße" />;
  const { route, model } = choice;
  const held = !!(model.existing || model.active);
  return (
    <button
      data-guide={`lock-${route.signalId}`}
      className={`route-position-${position}`}
      aria-pressed={held}
      {...directionIdentity(props, choice)}
      disabled={occupied || !!model.reason}
      onClick={() => lockChoice(props, choice)}
      onPointerEnter={() => props.onHover(route)}
      onFocus={() => props.onHover(route)}
      onPointerLeave={() => props.onHover(null)}
      onBlur={() => props.onHover(null)}
    />
  );
}

function NeutralButton({
  selected,
  props,
}: {
  selected?: Choice;
  props: Props;
}) {
  const existing = selected?.model.existing;
  const reason = existing && releaseSignalReason(props.state, existing);
  return (
    <button
      data-guide={existing && `release-${existing.id}`}
      className="route-position-neutral"
      aria-label={
        existing
          ? `Vorbereitete Fahrstraße ${existing.id} auflösen`
          : 'Fahrstraßenknebel in Mittelstellung'
      }
      aria-pressed={!selected}
      disabled={!existing || !!selected?.model.active || !!reason}
      title={reason ?? 'Mittelstellung: Fahrstraße auflösen'}
      onClick={() =>
        existing &&
        props.command({ type: 'releasePreparedRoute', routeId: existing.id })
      }
    />
  );
}

function SwitchHandle({ props, forward, backward }: HandleProps) {
  const selected = [forward, backward].find(
    (c) => c?.model.existing || c?.model.active,
  );
  return (
    <span className="route-position-controls">
      <span className="route-switch-handle" aria-hidden="true" />
      <DirectionButton
        choice={forward}
        occupied={!!selected}
        props={props}
        position="forward"
      />
      <NeutralButton selected={selected} props={props} />
      <DirectionButton
        choice={backward}
        occupied={!!selected}
        props={props}
        position="backward"
      />
    </span>
  );
}

function held(choice?: Choice) {
  return !!(choice?.model.existing || choice?.model.active);
}

function switchPosition(forward: Choice, backward?: Choice) {
  if (held(forward)) return 'forward';
  return held(backward) ? 'backward' : 'neutral';
}

export function RoutePairSwitch(props: Props) {
  const [forward, backward] = choices(props);
  const plate = { network: props.state.network, forward, backward };
  const position = switchPosition(forward, backward);
  const manual = props.state.interlockingMode === 'manual';
  useChangeSound(position, 'routeSwitch', manual);
  return (
    <div className="detected-route">
      <div
        className="route-switch route-pair-switch"
        role="group"
        aria-label="Fahrstraßenknebel: Hinweg, Mitte, Rückweg"
        data-position={position}
        data-testid={
          held(forward) || held(backward) ? 'prepared-route' : undefined
        }
      >
        <SwitchHandle props={props} forward={forward} backward={backward} />
        <RoutePairPlate {...plate} />
        {viaLabel(plate.network, props.pair.forward.path) && (
          <em className="route-switch-via">
            über {viaLabel(plate.network, props.pair.forward.path)}
          </em>
        )}
      </div>
    </div>
  );
}
