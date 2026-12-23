import type { ModelLayer } from './model-layer';
import type { CameraPose } from '../shared/camera-pose';
import type { TreeDetail } from './trees/tree-detail-option';
import type { VegetationLibrary } from './vegetation-library';
import type { MaterialPalette } from './coal-materials';
import type { Application, Container, Graphics } from './scene';
import type { RouteOption } from '../simulation/detected-routes';
import type {
  Command,
  GameState,
  Network,
  Point,
  Selection,
  LeverHover,
} from '../shared/types';
import type { SignalDrawing } from './signals';

export type MapControls = {
  cameraView: () => Readonly<CameraView>;
  zoom: (factor: number) => void;
  fit: () => void;
  focus: (point: Point, scale?: number, center?: boolean) => void;
  pan: (dx: number, dy: number) => void;
  follow: (vehicleId: string | null) => void;
  rotate: (step: number) => void;
  spin: (angle: number) => void;
  settle: () => void;
  tilt: (step: number) => void;
  pose: () => CameraPose;
  setPose: (pose: CameraPose | null) => void;
};
export type CabLook = {
  fov?: number;
  seat?: 'window' | 'firebox' | 'rear';
  side: -1 | 0 | 1;
  yaw: number;
  pitch: number;
};
export type WorldViewProps = {
  cabLook?: CabLook | null;
  state: GameState;
  capture?: boolean;
  selection: Selection;
  hoveredLever: LeverHover;
  hoveredRoute: RouteOption | null;
  hoveredBlock: string | null;
  showRoutes: boolean;
  showSignals: boolean;
  showTrackNames: boolean;
  showSelectionFrames: boolean;
  showBlocks: boolean;
  showJourneyTargets: boolean;
  showLoadingZones: boolean;
  showTrackAreas: boolean;
  showFps?: boolean;
  showCouplers?: boolean;
  showNumbers: boolean;
  shadows?: boolean;
  trees?: TreeDetail;
  steam?: boolean;
  mode: 'select' | 'route' | 'pick';
  debug: boolean;
  onScale: (meters: number) => void;
  onLoaded?: () => void;
  onFollow?: (vehicleId: string | null) => void;
  onSelect: (s: Selection) => void;
  onCommand: (c: Command) => void;
  onPick?: (pick: MapPick) => void;
  onCancelPick?: () => void;
  previewPick?: (pick: MapPick) => PointerAction | null;
  onPointerAction?: (action: PointerActionView | null) => void;
  consistId?: string;
  controls: { current: MapControls | null };
  onViewCommitted?: (view: { rotation: number; elevation: number }) => void;
};
export type PropsRef = { current: WorldViewProps };
export type PointerActionKind =
  | 'couple'
  | 'detach'
  | 'drive'
  | 'load'
  | 'unload'
  | 'sand'
  | 'water'
  | 'coal'
  | 'pullOut'
  | 'smokebox'
  | 'deslag'
  | 'repair';
export type PointerAction = {
  kind: PointerActionKind;
  title: string;
  detail?: string;
};
export type PointerActionView = PointerAction & { x: number; y: number };
export type MapPick =
  | { kind: 'vehicle'; id: string }
  | { kind: 'track'; edgeId: string; distance: number }
  | { kind: 'slagPit'; edgeId: string }
  | { kind: 'sand'; craneId: string }
  | { kind: 'waterCrane'; craneId: string }
  | { kind: 'coaling'; craneId: string };
export type SceneLayers = {
  world: Container;
  terrain: Graphics;
  scenery: Container;
  woodland: Container;
  ground: Container;
  zones: Container;
  trackAreas: Container;
  trackEnds: Graphics;
  rails: ModelLayer;
  trackRods: Container;
  trackTongues: Container;
  wires: Container;
  wireHighlights: Graphics;
  dynamic: Container;
  labels: Container;
  signalLayer: Container;
  signalDrawing: SignalDrawing;
};
export type WorldArtwork = {
  platform: MaterialPalette;
  coal: MaterialPalette;
};
export type CameraView = {
  scale: number;
  tx: number;
  ty: number;
  rotation?: number;
  squash?: number;
  elevation?: number;
};
export type NameplateLayers = {
  buildings: { current: HTMLDivElement | null };
  tracks: { current: HTMLDivElement | null };
  equipment: { current: HTMLDivElement | null };
};
export type WorldContext = {
  element: HTMLDivElement;
  app: Application;
  layers: SceneLayers;
  network: Network;
  artwork: WorldArtwork;
  props: PropsRef;
  plates: NameplateLayers;
  random: () => number;
  vegetation: VegetationLibrary;
};
export { trackNameplates } from './track-nameplates';
