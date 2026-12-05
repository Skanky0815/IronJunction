import { MapLoading } from './MapLoading';
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { GameState } from '../shared/types';
import { automaticBox } from '../ui/interlocking/automatic';
import { layoutKey, mountWorld } from './world-view-mount';
import { trackNameplates } from './world-view-types';
import type { WorldViewProps } from './world-view-types';

export type { MapControls } from './world-view-types';

const RENDER_ERROR =
  'WebGL konnte nicht gestartet werden. Bitte Hardwarebeschleunigung aktivieren oder einen aktuellen Browser verwenden.';

const afterFirstFrame = (run: () => void) =>
  requestAnimationFrame(() => requestAnimationFrame(run));

function reveal(
  setLoading: (loading: boolean) => void,
  props: RefObject<WorldViewProps>,
) {
  afterFirstFrame(() => {
    setLoading(false);
    props.current.onLoaded?.();
  });
}

function useWorldScene(props: WorldViewProps) {
  const [renderError, setRenderError] = useState('');
  const [loading, setLoading] = useState(true);
  const plateLayer = useRef<HTMLDivElement>(null);
  const trackPlateLayer = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null),
    current = useRef(props),
    shown = useRef<() => void>(() => {});
  current.current = props;
  const key = layoutKey(props.state.network);
  useEffect(() => () => shown.current(), []);
  useEffect(() => {
    let disposed = false;
    const plates = { buildings: plateLayer, tracks: trackPlateLayer };
    mountWorld(host.current!, current, plates, () => disposed)
      .then((release) => {
        if (disposed) return release();
        shown.current();
        shown.current = release;
        reveal(setLoading, current);
      })
      .catch(() => {
        if (!disposed) setRenderError(RENDER_ERROR);
      });
    return () => {
      disposed = true;
    };
  }, [key]);
  return { host, plateLayer, trackPlateLayer, renderError, loading };
}

export function WorldView(props: WorldViewProps) {
  const { host, plateLayer, trackPlateLayer, renderError, loading } =
    useWorldScene(props);
  return (
    <div
      ref={host}
      className={`world-view ${props.mode === 'route' ? 'routing' : ''}`}
      data-testid="world-map"
      aria-label="Interaktive Eisenbahnkarte: ziehen zum Verschieben, Mausrad zum Zoomen"
    >
      <BuildingNameplates
        state={props.state}
        layer={plateLayer}
        visible={props.showNumbers}
      />
      <TrackNameplates
        visible={props.showTrackNames || props.showNumbers}
        layer={trackPlateLayer}
      />
      {loading && !renderError && <MapLoading />}
      {renderError && (
        <p className="render-error" role="alert">
          {renderError}
        </p>
      )}
    </div>
  );
}

function BuildingNameplates(props: {
  state: GameState;
  layer: RefObject<HTMLDivElement | null>;
  visible: boolean;
}) {
  return (
    <div
      className="building-nameplates"
      ref={props.layer}
      aria-hidden="true"
      style={{ visibility: props.visible ? undefined : 'hidden' }}
    >
      {props.state.network.interlockings.map((box) => (
        <span
          key={box.id}
          data-interlocking-id={box.id}
          data-automatic={automaticBox(props.state, box)}
        >
          {box.id}
        </span>
      ))}
    </div>
  );
}

function TrackNameplates(props: {
  visible: boolean;
  layer: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      className="track-nameplates"
      ref={props.layer}
      aria-hidden="true"
      style={{ display: props.visible ? undefined : 'none' }}
    >
      {trackNameplates.map((track) => (
        <span key={track.id} data-track-id={track.id}>
          {track.text}
        </span>
      ))}
    </div>
  );
}
