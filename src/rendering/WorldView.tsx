import { publishBuildProfile } from './build-profile';
import { worldRenderError } from './world-render-error';
import { MapLoading } from './MapLoading';
import { platesOf } from './equipment-nameplates';
import { EquipmentNameplates } from './EquipmentNameplates';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PointerActionBadge } from './PointerActionBadge';
import type { RefObject } from 'react';
import type { GameState } from '../shared/types';
import { automaticBox } from '../ui/interlocking/automatic';
import { layoutKey, mountWorld } from './world-view-mount';
import { trackNameplates } from './world-view-types';
import type {
  NameplateLayers,
  PointerActionView,
  WorldViewProps,
} from './world-view-types';

export type { MapControls } from './world-view-types';

const afterFirstFrame = (run: () => void) =>
  requestAnimationFrame(() => requestAnimationFrame(run));

function reveal(
  setLoading: (loading: boolean) => void,
  props: RefObject<WorldViewProps>,
  disposed: () => boolean,
) {
  afterFirstFrame(() => {
    if (disposed()) return;
    setLoading(false);
    props.current.onLoaded?.();
  });
}

function remountOnRestore(host: HTMLDivElement | null, remount: () => void) {
  host
    ?.querySelector('canvas')
    ?.addEventListener('webglcontextrestored', remount, { once: true });
}

type WorldMount = {
  host: RefObject<HTMLDivElement | null>;
  current: RefObject<WorldViewProps>;
  plates: NameplateLayers;
  setLoading: (loading: boolean) => void;
  setRenderError: (error: string) => void;
};

function useMountedWorld(m: WorldMount, key: string) {
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    let disposed = false;
    let releaseWorld: (() => void) | undefined;
    m.setLoading(true);
    m.setRenderError('');
    mountWorld(m.host.current!, m.current, m.plates, () => disposed)
      .then((release) => {
        if (disposed) return release();
        releaseWorld = release;
        remountOnRestore(m.host.current, () => setEpoch((n) => n + 1));
        reveal(m.setLoading, m.current, () => disposed);
      })
      .catch((error: unknown) => {
        if (!disposed) m.setRenderError(worldRenderError(error));
      });
    return () => {
      disposed = true;
      releaseWorld?.();
    };
  }, [key, epoch]);
}

function useMapLoading(host: RefObject<HTMLDivElement | null>) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading && host.current) publishBuildProfile(host.current, 'ready');
  }, [host, loading]);
  return [loading, setLoading] as const;
}

function useWorldScene(props: WorldViewProps) {
  const [renderError, setRenderError] = useState('');
  const plateLayer = useRef<HTMLDivElement>(null);
  const trackPlateLayer = useRef<HTMLDivElement>(null);
  const equipmentLayer = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null),
    current = useRef(props);
  current.current = props;
  const [loading, setLoading] = useMapLoading(host);
  const plates = {
    buildings: plateLayer,
    tracks: trackPlateLayer,
    equipment: equipmentLayer,
  };
  const layout = layoutKey(props.state.network);
  useMountedWorld(
    { host, current, plates, setLoading, setRenderError },
    `${layout}/${props.trees ?? 'near'}`,
  );
  return {
    host,
    layout,
    plateLayer,
    trackPlateLayer,
    equipmentLayer,
    renderError,
    loading,
  };
}

function usePointerAction() {
  const show = useRef<(action: PointerActionView | null) => void>(() => {});
  const register = useCallback(
    (fn: (action: PointerActionView | null) => void) => {
      show.current = fn;
    },
    [],
  );
  const onPointerAction = useCallback(
    (action: PointerActionView | null) => show.current(action),
    [],
  );
  return { register, onPointerAction };
}

export function WorldView(props: WorldViewProps) {
  const pointer = usePointerAction();
  const clearAction = pointer.onPointerAction;
  useEffect(() => clearAction(null), [props.mode, clearAction]);
  const scene = useWorldScene({
    ...props,
    onPointerAction: pointer.onPointerAction,
  });
  const { host, renderError, loading } = scene;
  return (
    <div
      ref={host}
      className={`world-view ${props.mode === 'route' ? 'routing' : ''}`}
      data-testid="world-map"
      aria-label="Interaktive Eisenbahnkarte: ziehen zum Verschieben, Mausrad zum Zoomen"
    >
      <MapNameplates props={props} scene={scene} />
      <PointerActionBadge register={pointer.register} />
      {loading && !renderError && <MapLoading />}
      {renderError && (
        <p className="render-error" role="alert">
          {renderError}
        </p>
      )}
    </div>
  );
}

type NameplateProps = {
  props: WorldViewProps;
  scene: ReturnType<typeof useWorldScene>;
};
function MapNameplates({ props, scene }: NameplateProps) {
  const tracks = useMemo(
    () => trackNameplates(props.state.network),
    [scene.layout],
  );
  const plates = useMemo(() => platesOf(props.state.network), [scene.layout]);
  return (
    <>
      <BuildingNameplates
        state={props.state}
        layer={scene.plateLayer}
        visible={props.showNumbers}
      />
      <TrackNameplates
        plates={tracks}
        visible={props.showTrackNames || props.showNumbers}
        layer={scene.trackPlateLayer}
      />
      <EquipmentNameplates
        plates={plates}
        visible={props.showNumbers}
        layer={scene.equipmentLayer}
      />
    </>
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
  plates: ReturnType<typeof trackNameplates>;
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
      {props.plates.map((track) => (
        <span key={track.id} data-track-id={track.id}>
          {track.text}
        </span>
      ))}
    </div>
  );
}
