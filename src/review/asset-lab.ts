import { describeS36 } from './asset-lab-s36';
import { describeT18 } from './asset-lab-t18';
import { townSetup, townZoom, describeTown } from './asset-lab-town';
import { gmlSetup, gmlZoom, describeGml } from './asset-lab-gml';
import { ssmlSetup, ssmlZoom, describeSsml } from './asset-lab-ssml';
import {
  flatWagonsSetup,
  flatWagonsZoom,
  describeFlatWagons,
} from './asset-lab-flat-wagons';
import { hrmzSetup, hrmzZoom, describeHrmz } from './asset-lab-hrmz';
import { pw4Setup, pw4Zoom, describePw4 } from './asset-lab-pw4';
import { ommkSetup, ommkZoom, describeOmmk } from './asset-lab-ommk';
import { describeP8 } from './asset-lab-p8';
import { describeS9 } from './asset-lab-s9';
import { describeT161 } from './asset-lab-t161';
import { describeG3 } from './asset-lab-g3';
import { describeG10l } from './asset-lab-g10l';
import { locomotiveSetup, locomotiveZoom } from './asset-lab-loco-zoom';
import {
  workerHouseSetup,
  workerHouseZoom,
  describeWorkerHouses,
} from './asset-lab-worker-houses';
import {
  expressSetup,
  expressZoom,
  describeExpress,
} from './asset-lab-express';
import { pwPostSetup, pwPostZoom, describePwPost } from './asset-lab-pwpost';
import { ccSetup, ccZoom, describeCc } from './asset-lab-cc';
import { pwSetup, pwZoom, describePw } from './asset-lab-pw';
import {
  personnelSetup,
  personnelZoom,
  describePersonnel,
} from './asset-lab-personnel';
import { smlSetup, smlZoom, describeSml } from './asset-lab-sml';
import { describeG81 } from './asset-lab-g81';
import { describeT11 } from './asset-lab-t11';
import { t3Setup, describeT3 } from './asset-lab-t3';
import { pw3Setup, pw3Zoom, describePw3 } from './asset-lab-pw3';
import {
  compartmentCoachSetup,
  compartmentCoachZoom,
  describeCompartmentCoach,
} from './asset-lab-compartment-coach';
import { omkSetup, omkZoom, describeOmkReview } from './asset-lab-omk';
import { g10Setup, g10Zoom, describeG10Review } from './asset-lab-g10';
import { overheadSetup, overheadZoom } from './asset-lab-overhead-setup';
import { quarrySetup, quarryZoom } from './asset-lab-quarry';
import { sawmillSetup, sawmillZoom } from './asset-lab-sawmill';
import { bedSetup, turnoutSleeperSetup } from './asset-lab-sleepers';
import { treeStudySetup } from './asset-lab-tree-study';
import { signalBoxSetup, signalBoxZoom } from './asset-lab-signal-box';
import { junctionSetup } from './asset-lab-junctions';
import { track3dSetup } from './asset-lab-track3d';
import { crossingSetup, crossingZoom } from './asset-lab-crossing';
import { blockPostSetup, blockPostZoom } from './asset-lab-block-post';
import { loadVegetationMaterials } from '../rendering/vegetation-model';
import {
  switchLanternSetup,
  switchLanternPreviews,
} from './asset-lab-switch-lanterns';
import {
  distantSignalsSetup,
  distantSignalPreviews,
} from './asset-lab-distant-signals';
import {
  mainSignalsSetup,
  mainSignalPreviews,
  mainSignalZoom,
} from './asset-lab-main-signals';
import { signalsSetup } from './asset-lab-ground-signals';
import { loadPlatformMaterials } from '../rendering/platform-materials';
import { loadTerrainMaterials } from '../rendering/terrain/terrain-materials';
import { boardsSetup, attachBoardExport } from './asset-lab-boards';
import { bannerSetup } from './asset-lab-banner';
import { loadCoalMaterials } from '../rendering/coal-materials';
import { syncLabPreview } from './asset-lab-preview-model';
import { loadGroundTiles } from '../rendering/ground-tiles';
import { Application, Container, Graphics } from '../rendering/scene';
import { drawLab } from './asset-lab-drawing';
import type { LabView } from './asset-lab-drawing';
import { coalSetup, groundSetup, loadAssets } from './asset-lab-state';
import { terrainSetup } from './asset-lab-terrain';
import type { LabState } from './asset-lab-state';
import { attachLabControls, publishLab } from './asset-lab-controls';
import { attachLabPointer } from './asset-lab-input';
import './asset-lab.css';
async function start() {
  describeStudies();
  const host = document.querySelector<HTMLDivElement>('#viewport')!,
    app = new Application();
  await app.init({
    resizeTo: host,
    background: bannerSetup() ? 0xa6b58c : 0xdce1d2,
    antialias: true,
    resolution: Math.min(devicePixelRatio, 2),
    autoDensity: true,
    autoStart: false,
  });
  app.canvas.tabIndex = 0;
  app.canvas.setAttribute(
    'aria-label',
    'Objekte auf dem Testgleis auswählen und verschieben',
  );
  host.appendChild(app.canvas);
  const view = await createView(app);
  startLab(view, host);
}
async function createView(app: Application): Promise<LabView> {
  const layers = labLayers(app);
  const platformMaterials = loadPlatformMaterials();
  const [coalMaterials] = await Promise.all([
    loadCoalMaterials(),
    loadGroundTiles(),
    loadVegetationMaterials(),
    loadTerrainMaterials(),
  ]);
  return {
    app,
    ...layers,
    coalMaterials,
    platformMaterials: await platformMaterials,
    hits: new Map(),
  };
}
function labLayers(app: Application) {
  const world = new Container(),
    bed = new Graphics(),
    bedding = new Container({ label: 'lab-track-beds' }),
    channels = new Container({ label: 'lab-track-channels' }),
    below = new Container(),
    cars = new Container(),
    above = new Container(),
    marks = new Container();
  world.addChild(bed, bedding, channels, below, cars, above, marks);
  app.stage.addChild(world);
  return { world, bed, bedding, channels, below, cars, above, marks };
}
function labZoom() {
  if (flatWagonsSetup() || hrmzSetup() || pw4Setup()) return newWagonZoom();
  if (ommkSetup()) return ommkZoom();
  if (workerHouseSetup()) return workerHouseZoom();
  if (expressSetup()) return expressZoom();
  if (pwPostSetup()) return pwPostZoom();
  if (ccSetup()) return ccZoom();
  if (pwSetup()) return pwZoom();
  if (personnelSetup()) return personnelZoom();
  if (smlSetup()) return smlZoom();
  const locomotive = locomotiveZoom();
  if (locomotive) return locomotive;
  if (pw3Setup()) return pw3Zoom();
  if (compartmentCoachSetup()) return compartmentCoachZoom();
  if (omkSetup()) return omkZoom();
  if (g10Setup()) return g10Zoom();
  if (bedSetup()) return 28;
  if (overheadSetup()) return overheadZoom();
  if (quarrySetup()) return quarryZoom();
  if (sawmillSetup()) return sawmillZoom();
  if (signalBoxSetup()) return signalBoxZoom();
  if (blockPostSetup()) return blockPostZoom();
  if (turnoutSleeperSetup()) return turnoutZoom();
  if (junctionSetup() || track3dSetup()) return track3dSetup() ? 48 : 30;
  if (treeStudySetup()) return 10;
  if (switchLanternSetup()) return 80;
  return infrastructureZoom();
}
function infrastructureZoom() {
  if (townSetup()) return townZoom();
  if (crossingSetup()) return crossingZoom();

  if (gmlSetup()) return gmlZoom();
  if (ssmlSetup()) return ssmlZoom();
  return mainSignalsSetup() || distantSignalsSetup()
    ? mainSignalZoom()
    : signalsSetup()
      ? 40
      : bannerSetup()
        ? 18
        : terrainSetup()
          ? 10
          : groundSetup() || boardsSetup()
            ? 32
            : 24;
}
const newWagonZoom = () =>
  flatWagonsSetup() ? flatWagonsZoom() : hrmzSetup() ? hrmzZoom() : pw4Zoom();
const customStudy = () =>
  [
    townSetup,
    workerHouseSetup,
    expressSetup,
    ommkSetup,
    pw4Setup,
    hrmzSetup,
    flatWagonsSetup,
    gmlSetup,
    ssmlSetup,
  ].some((setup) => setup());
function initialSnap() {
  return (
    !customStudy() &&
    ![
      expressSetup,
      pwPostSetup,
      ccSetup,
      pwSetup,
      personnelSetup,
      smlSetup,
      locomotiveSetup,
      t3Setup,
      pw3Setup,
      compartmentCoachSetup,
      omkSetup,
      ommkSetup,
      g10Setup,
      coalSetup,
      groundSetup,
      bannerSetup,
      boardsSetup,
    ].some((setup) => setup())
  );
}
function initialState(): LabState {
  const assets = loadAssets();
  return {
    previewId: null,
    previewValue: 'halt',
    previews: initialPreviews(),
    assets,
    selected: bannerSetup() ? null : (assets[0]?.id ?? null),
    zoom: labZoom(),
    panX: overheadSetup() ? 5 * labZoom() : treeStudySetup() ? -20 : 0,
    panY: townSetup()
      ? -17 * townZoom()
      : overheadSetup()
        ? 8 * labZoom()
        : treeStudySetup()
          ? -20
          : coalSetup()
            ? 130
            : 0,
    snap: initialSnap(),
    anchors: initialAnchors(),
    grid: initialGrid(),
    elapsed: null,
    playing: false,
    swingDirection: 'auto',
  };
}
function startLab(view: LabView, host: HTMLDivElement) {
  const state = initialState();
  const update = () => {
    syncLabPreview(state);
    drawLab(view, state);
    publishLab(state);
  };
  attachLabControls(state, update);
  attachBoardExport(view, state);
  attachLabPointer(view, state, update);
  const observer = new ResizeObserver(() => {
    view.app.resize();
    update();
  });
  observer.observe(host);
  window.addEventListener(
    'pagehide',
    (event) => {
      state.playing = false;
      if (!event.persisted) {
        observer.disconnect();
        view.app.destroy(true, { children: true, context: true });
      }
    },
    { once: true },
  );
  update();
  publishReady(view);
}
start().catch((error: unknown) => {
  document.querySelector('#phase')!.textContent =
    `Vorschau konnte nicht geladen werden: ${String(error)}`;
});
function publishReady(view: LabView) {
  document.documentElement.dataset.platformMaterialCount = String(
    new Set(Object.values(view.platformMaterials).filter(Boolean)).size,
  );
  document.documentElement.dataset.coalMaterialCount = String(
    Object.values(view.coalMaterials).filter(Boolean).length,
  );
  document.documentElement.dataset.labReady = 'true';
}
function initialPreviews() {
  if (switchLanternSetup()) return switchLanternPreviews();
  if (distantSignalsSetup()) return distantSignalPreviews();
  return mainSignalsSetup() ? mainSignalPreviews() : {};
}

const GRID_FREE_SETUPS = [
  townSetup,
  gmlSetup,
  ssmlSetup,
  flatWagonsSetup,
  workerHouseSetup,
  expressSetup,
  ommkSetup,
  pw4Setup,
  hrmzSetup,
  pwPostSetup,
  pwSetup,
  personnelSetup,
  locomotiveSetup,
  junctionSetup,
  track3dSetup,
  t3Setup,
  pw3Setup,
  omkSetup,
  g10Setup,
  groundSetup,
  bannerSetup,
  boardsSetup,
  signalsSetup,
  mainSignalsSetup,
  treeStudySetup,
  distantSignalsSetup,
  switchLanternSetup,
  crossingSetup,
  blockPostSetup,
  signalBoxSetup,
  sawmillSetup,
  quarrySetup,
  overheadSetup,
];
function initialGrid() {
  return !GRID_FREE_SETUPS.some((setup) => setup());
}
function turnoutZoom() {
  return Math.min(
    20,
    Math.max(
      8,
      Math.floor(
        ((document.querySelector('#viewport')?.clientWidth ?? 1000) - 60) / 48,
      ),
    ),
  );
}
function initialAnchors() {
  return (
    !customStudy() &&
    ![
      pwPostSetup,
      pwSetup,
      personnelSetup,
      locomotiveSetup,
      t3Setup,
      pw3Setup,
      compartmentCoachSetup,
      omkSetup,
      ommkSetup,
      pw4Setup,
      hrmzSetup,
      groundSetup,
      bannerSetup,
      boardsSetup,
    ].some((setup) => setup())
  );
}
function describeStudies() {
  describeTown();
  describeGml();
  describeSsml();
  describeFlatWagons();
  describePw4();
  describeHrmz();
  describeOmmk();
  describeWorkerHouses();
  describeExpress();
  describeCc();
  describePwPost();
  describePw();
  describeG10Review();
  describeOmkReview();
  describeCompartmentCoach();
  describePw3();
  describeT3();
  describeT11();
  describeSml();
  describeP8();
  describeS9();
  describeT161();
  describeS36();
  describeT18();
  describeG3();
  describeG10l();
  describeG81();
  describePersonnel();
}
