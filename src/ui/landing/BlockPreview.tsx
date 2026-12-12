import { BlockApparatusFields } from '../interlocking/BlockApparatusFields';
import { BlockPermissionControl } from '../interlocking/BlockPermissionControl';
import type { LineDirection, LineStatus } from '../../simulation/line-blocks';
import '../interlocking/line-block-apparatus.css';
import '../route/route-block-apparatus.css';
import '../route/route-three-position.css';

export type Position = {
  branch: boolean;
  step: number;
  releasing: boolean;
  direction: LineDirection;
};
export type ControlsProps = Position & { change: (next: Position) => void };

function BlockFields({ branch, step, direction, change }: ControlsProps) {
  const state: LineStatus['state'] = step === 3 ? 'reserved' : 'free';
  const line = { state, direction };
  return (
    <div className="line-block-apparatus">
      <div className="block-apparatus-field">
        <BlockApparatusFields
          neighbour="Westhafen"
          line={line}
          status={state === 'free' ? 'frei' : 'vorgeblockt'}
        />
        <BlockPermissionControl
          id="west"
          neighbour="Westhafen"
          line={{ direction, state: step ? 'reserved' : 'free' }}
          command={(command) => {
            if (command.type === 'requestLinePermission')
              change({
                branch,
                step,
                releasing: false,
                direction: command.direction,
              });
          }}
        />
      </div>
    </div>
  );
}

function RoutePlate({ track }: { track: number }) {
  return (
    <b className="route-pair-plate" aria-hidden="true">
      <span className="route-pair-direction">
        ↑
        <span>
          A<br />
          {track}
        </span>
      </span>
      <span className="route-switch-plate-rule" />
      <span className="route-pair-direction">
        ↓
        <span>
          Q{track}
          <br />
          Westhafen
        </span>
      </span>
    </b>
  );
}

function RouteKnob({
  track,
  branch,
  step,
  direction,
  releasing,
  change,
}: ControlsProps & { track: number }) {
  const matches = track === (branch ? 2 : 1);
  const locked = matches && step > 0;
  const position = direction === 'inbound' ? 'forward' : 'backward';
  return (
    <button
      type="button"
      className="route-switch route-pair-switch"
      aria-label={`Fahrstraße Gleis ${track}`}
      aria-pressed={locked}
      data-next={matches && (step === 0 || (step === 1 && releasing))}
      disabled={!matches || step > 1}
      data-position={locked ? position : 'neutral'}
      onClick={() =>
        change({ branch, direction, releasing: false, step: locked ? 0 : 1 })
      }
    >
      <span className="route-switch-handle" aria-hidden="true" />
      <RoutePlate track={track} />
      <span className="landing-track-number">Gleis {track}</span>
    </button>
  );
}

export function BlockPreview(props: ControlsProps) {
  return (
    <div className="landing-block interlocking-strip">
      <BlockFields {...props} />
      <div className="landing-routes">
        <RouteKnob track={1} {...props} />
        <RouteKnob track={2} {...props} />
      </div>
    </div>
  );
}
