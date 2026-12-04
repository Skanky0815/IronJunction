import type { VegetationLibrary } from './vegetation-library';
import type { MaterialPalette } from './coal-materials';
import type { Application, Container, Graphics } from 'pixi.js';
import type { RouteOption } from '../simulation/detected-routes';
import type {
  Command,
  GameState,
  Network,
  Point,
  Selection,
} from '../shared/types';
import type { SignalDrawing } from './signals';
import type { loadSceneryArtwork } from './scenery-art';
import type { VehicleArtwork } from './vehicle-art';

export type MapControls = {
  zoom: (factor: number) => void;
  fit: () => void;
  focus: (point: Point, scale?: number) => void;
  pan: (dx: number, dy: number) => void;
  follow: (vehicleId: string | null) => void;
  rotate: (step: number) => void;
  tilt: (step: number) => void;
};
export type WorldViewProps = {
  state: GameState;
  selection: Selection;
  hoveredLever: Selection;
  hoveredRoute: RouteOption | null;
  hoveredBlock: string | null;
  showRoutes: boolean;
  showSignals: boolean;
  showTrackNames: boolean;
  showSelectionFrames: boolean;
  showBlocks: boolean;
  showJourneyTargets: boolean;
  showNumbers: boolean;
  mode: 'select' | 'route' | 'pick';
  debug: boolean;
  onScale: (meters: number) => void;
  onFollow?: (vehicleId: string | null) => void;
  onSelect: (s: Selection) => void;
  onCommand: (c: Command) => void;
  onPick?: (pick: MapPick) => void;
  consistId?: string;
  controls: { current: MapControls | null };
  onViewCommitted?: (view: { rotation: number; elevation: number }) => void;
};
export type PropsRef = { current: WorldViewProps };
export type MapPick =
  | { kind: 'vehicle'; id: string }
  | { kind: 'track'; edgeId: string; distance: number };
export type SceneLayers = {
  world: Container;
  terrain: Graphics;
  scenery: Container;
  woodland: Container;
  woodlandFloor: Container;
  rails: Graphics;
  trackRods: Container;
  trackTongues: Container;
  wires: Graphics;
  wireHighlights: Graphics;
  dynamic: Container;
  labels: Container;
  signalLayer: Container;
  signalDrawing: SignalDrawing;
};
export type WorldArtwork = {
  platform: MaterialPalette;
  coal: MaterialPalette;
  vehicles: VehicleArtwork | null;
  scenery: Awaited<ReturnType<typeof loadSceneryArtwork>>;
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
