import { VehiclePortrait } from './VehiclePortrait';
import { PassengerPanel } from './PassengerPanel';
import { CargoPanel, CargoDetails } from './CargoPanel';
import { InterlockingMode } from './InterlockingMode';
import { cargoBusy } from '../simulation/cargo';
import { routeOperator } from '../simulation/interlocking';
import { FreightPanel } from './FreightPanel';
import { automaticConsist } from '../simulation/freight';
import { useRef, useState } from 'react';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  LockKeyhole,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Crosshair,
  Download,
  Factory,
  Flag,
  GitBranch,
  Hand,
  Layers,
  Link2,
  LocateFixed,
  MapPin,
  Minus,
  MousePointer2,
  Navigation,
  Pause,
  Play,
  Plus,
  Radio,
  Save,
  Scissors,
  Settings2,
  Square,
  TrainFront,
  Truck,
  Unlink,
  X,
} from 'lucide-react';
import { useSimulation } from '../application/useSimulation';
import type { Selection } from '../shared/types';
import { consistLength, occupancy, vehiclePoses } from '../simulation/track';
import { WorldView } from '../rendering/WorldView';
import type { MapControls } from '../rendering/WorldView';
import { ReleaseRoute } from './RouteOperations';
import { WeichenLantern } from './WeichenLantern';
import { SignalPanel } from './SignalPanel';
import { signalPoint } from '../rendering/signals';
import type { RouteOption } from '../simulation/detected-routes';
import { InterlockingPanel } from './InterlockingPanel';
import { canService } from '../simulation/service';
import { brakingDistance } from '../simulation/motion';
import { TRACK_GAUGE } from '../simulation/trackwork';
import { crossingLockReason, switchLockReason } from '../simulation/signalling';
import { loadGame, saveGame } from '../persistence/save';
const clock = (time: number) =>
  new Date(time * 1000).toISOString().slice(11, 19);
export function App() {
  const { state, error, command, restore } = useSimulation();
  const [selection, setSelection] = useState<Selection>({
      kind: 'vehicle',
      id: 'lok-01',
    }),
    [showRoutes, setShowRoutes] = useState(true),
    [showSignals, setShowSignals] = useState(true),
    [showTrackNames, setShowTrackNames] = useState(true),
    [showSelectionFrames, setShowSelectionFrames] = useState(true),
    [showBlocks, setShowBlocks] = useState(false),
    [showStopMarkers, setShowStopMarkers] = useState(true),
    [optionsOpen, setOptionsOpen] = useState(false),
    [hoveredRoute, setHoveredRoute] = useState<RouteOption | null>(null),
    [hoveredBlock, setHoveredBlock] = useState<string | null>(null),
    [hoveredLever, setHoveredLever] = useState<Selection>(null),
    [mode, setMode] = useState<'select' | 'route'>('select'),
    [debug, setDebug] = useState(false),
    [mapScale, setMapScale] = useState(100),
    [tab, setTab] = useState<
      'betrieb' | 'fahrzeuge' | 'handbuch' | 'uebergabe' | 'auftraege'
    >('betrieb'),
    [trafficTab, setTrafficTab] = useState<'freight' | 'passenger'>('freight'),
    [toast, setToast] = useState(''),
    [help, setHelp] = useState(false),
    [logOpen, setLogOpen] = useState(false);
  const controls = useRef<MapControls | null>(null);
  if (!state)
    return (
      <div className="loading">
        <TrainFront size={36} />
        <h1>Rail & Freight</h1>
        <p>{error || 'Betriebsstelle wird vorbereitet …'}</p>
      </div>
    );
  const vehicle =
      selection?.kind === 'vehicle' ? state.vehicles[selection.id] : null,
    consist = vehicle
      ? state.consists.find((c) => c.vehicleIds.includes(vehicle.id))
      : null;
  const edge =
      selection?.kind === 'track' ? state.network.edges[selection.id] : null,
    sw =
      selection?.kind === 'switch'
        ? state.network.switches.find((x) => x.id === selection.id)
        : null;
  const interlocking =
    selection?.kind === 'interlocking'
      ? state.network.interlockings.find((b) => b.id === selection.id)
      : null;
  const turnout = sw
    ? state.network.turnouts.find((t) => t.switchId === sw.id)
    : null;
  const crossing =
    selection?.kind === 'crossing'
      ? state.network.crossings.find((c) => c.id === selection.id)
      : null;
  const signal =
    selection?.kind === 'signal'
      ? state.network.signals.find((s) => s.id === selection.id)
      : null;
  const reservation = consist
    ? state.reservations.find((r) => r.consistId === consist.id)
    : null;
  const moving = state.reservations.filter((r) => r.phase === 'active').length,
    latest = state.events.at(-1)!;
  const automatic = !!consist && automaticConsist(state, consist);
  const handling = !!consist && cargoBusy(state, consist);
  const operator = !!consist && routeOperator(state, consist);
  const powered =
    !automatic &&
    consist?.vehicleIds.some((id) => state.vehicles[id].kind === 'locomotive');
  const select = (s: Selection) => {
    setHoveredRoute(null);
    setHoveredBlock(null);
    setHoveredLever(null);
    setSelection(s);
    setMode('select');
    setTab('betrieb');
  };
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 4500);
  };
  const save = async () => {
    try {
      await saveGame(state);
      notify('Spielstand lokal gespeichert.');
    } catch (e) {
      notify(`Speichern fehlgeschlagen: ${String(e)}`);
    }
  };
  const load = async () => {
    try {
      restore(await loadGame());
      setMode('select');
      notify('Spielstand geladen.');
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          aria-label="Rail and Freight Startansicht"
          onClick={(e) => {
            e.preventDefault();
            setTab('betrieb');
            controls.current?.fit();
          }}
        >
          <span className="brand-mark">
            <TrainFront size={25} strokeWidth={1.6} />
          </span>
          <span>
            RAIL <i>&</i> FREIGHT<small>RAILWAY OPERATIONS SIMULATOR</small>
          </span>
        </a>
        <nav aria-label="Hauptnavigation">
          <button
            className={tab === 'betrieb' && !interlocking ? 'active' : ''}
            onClick={() => setTab('betrieb')}
          >
            <Radio size={15} />
            Betrieb
          </button>
          <button
            className={tab === 'fahrzeuge' ? 'active' : ''}
            onClick={() => setTab('fahrzeuge')}
          >
            <TrainFront size={15} />
            Fahrzeuge{' '}
            <span className="nav-count">
              {Object.keys(state.vehicles).length}
            </span>
          </button>
          <button
            className={interlocking && tab === 'betrieb' ? 'active' : ''}
            onClick={() => select({ kind: 'interlocking', id: 'Fw' })}
          >
            <Building2 size={15} />
            Stellwerke
          </button>
          <button
            className={tab === 'uebergabe' ? 'active' : ''}
            onClick={() => setTab('uebergabe')}
          >
            <Truck size={15} />
            Übergabe
          </button>
          <button
            className={tab === 'auftraege' ? 'active' : ''}
            onClick={() => setTab('auftraege')}
          >
            <Truck size={15} />
            Aufträge
          </button>
          <button
            className={tab === 'handbuch' ? 'active' : ''}
            onClick={() => setTab('handbuch')}
          >
            <BookOpen size={15} />
            Handbuch
          </button>
        </nav>
        <div className="header-operations" aria-label="Betriebssteuerung">
          <div className="time-control">
            <button
              aria-label={
                state.paused ? 'Simulation fortsetzen' : 'Simulation pausieren'
              }
              className="pause-button"
              onClick={() => command({ type: 'pause' })}
            >
              {state.paused ? (
                <Play size={16} fill="currentColor" />
              ) : (
                <Pause size={16} fill="currentColor" />
              )}
            </button>
            <div className="clock">
              <b>{clock(state.time)}</b>
              <span>
                TAG{' '}
                {String(Math.floor(state.time / 86400) + 1).padStart(2, '0')} ·
                BETRIEBSZEIT
              </span>
            </div>
            <div className="speed-controls">
              {[1, 2, 4, 8].map((n) => (
                <button
                  key={n}
                  className={state.speed === n ? 'active' : ''}
                  onClick={() => command({ type: 'speed', speed: n })}
                >
                  {n}×
                </button>
              ))}
            </div>
          </div>
          <button
            className={`event-summary ${latest.kind}`}
            aria-label="Betriebsprotokoll öffnen"
            title={latest.message}
            onClick={() => setLogOpen(!logOpen)}
          >
            <span className="event-light" />
            <span>Log</span>
            <ChevronDown size={14} />
          </button>
        </div>
        <div className="top-actions">
          <button
            className="icon-button"
            title="Spielstand speichern"
            aria-label="Spielstand speichern"
            onClick={() => void save()}
          >
            <Save size={18} />
          </button>
          <button
            className="icon-button"
            title="Spielstand laden"
            aria-label="Spielstand laden"
            onClick={() => void load()}
          >
            <Download size={18} />
          </button>
          <button
            className="icon-button"
            title="Hilfe"
            aria-label="Hilfe"
            onClick={() => setHelp(true)}
          >
            <CircleHelp size={18} />
          </button>
        </div>
      </header>
      <section className="operation-bar">
        <div className="location">
          <span className="live-dot" />
          <b>Falkenried</b>
          <ChevronDown size={13} />
          <span className="divider" />
          <span>Freies Rangieren</span>
        </div>
        <InterlockingMode state={state} command={command} />
        <div className="session-stats">
          <span>
            <GitBranch size={14} />
            <b>4</b> Bahnhofsgleise
          </span>
          <span>
            <TrainFront size={14} />
            <b>
              {
                Object.values(state.vehicles).filter(
                  (v) => v.kind === 'locomotive',
                ).length
              }
            </b>{' '}
            Lokomotiven
          </span>
          <span>
            <Truck size={14} />
            <b>
              {
                Object.values(state.vehicles).filter((v) => v.kind === 'wagon')
                  .length
              }
            </b>{' '}
            Güterwagen
          </span>
        </div>
        <span className="local-save">
          <span /> Lokal · Einzelspieler
        </span>
      </section>
      <main
        className={`workspace ${interlocking && tab === 'betrieb' ? 'interlocking-workspace' : ''}`}
      >
        <aside className="tool-rail" aria-label="Kartenwerkzeuge">
          <span className="tool-label">BETRIEB</span>
          <button
            className={mode === 'select' ? 'tool active' : 'tool'}
            title="Auswählen"
            aria-label="Auswählen"
            onClick={() => setMode('select')}
          >
            <MousePointer2 size={20} />
          </button>
          <button
            className={mode === 'route' ? 'tool active' : 'tool'}
            title="Fahrziel setzen"
            aria-label="Fahrziel setzen"
            disabled={
              !powered || handling || consist?.target !== null || !!reservation
            }
            onClick={() => setMode(mode === 'route' ? 'select' : 'route')}
          >
            <Navigation size={20} />
          </button>
          <button
            className="tool"
            title="Weichenübersicht"
            aria-label="Weichenübersicht"
            onClick={() => {
              select({ kind: 'switch', id: 'W01' });
            }}
          >
            <GitBranch size={21} />
          </button>
          <button
            className="tool"
            title="Signale anzeigen"
            aria-label="Signale anzeigen"
            onClick={() => select({ kind: 'signal', id: 'A' })}
          >
            <Flag size={21} />
          </button>
          <span className="rail-separator" />
          <button
            className={debug ? 'tool active' : 'tool'}
            title="Gleisbelegung anzeigen"
            aria-label="Gleisbelegung anzeigen"
            onClick={() => setDebug(!debug)}
          >
            <Layers size={20} />
          </button>
          <button
            className={`tool options-button ${optionsOpen ? 'active' : ''}`}
            aria-label="Ansichtsoptionen"
            aria-expanded={optionsOpen}
            aria-controls="view-options"
            title="Ansicht & Stellwerk"
            onClick={() => setOptionsOpen(!optionsOpen)}
          >
            <Settings2 size={20} />
            <span>Ansicht</span>
          </button>
          <button
            className="tool"
            title="Karte einpassen"
            aria-label="Karte einpassen"
            onClick={() => controls.current?.fit()}
          >
            <LocateFixed size={21} />
          </button>
          <div className="rail-bottom">
            <span className="north">
              N<ArrowLeft size={17} />
            </span>
            <button
              className="tool"
              title="Bedienhilfe"
              aria-label="Bedienhilfe"
              onClick={() => setHelp(true)}
            >
              <CircleHelp size={20} />
            </button>
          </div>
        </aside>
        <section className="map-area">
          <WorldView
            state={state}
            selection={selection}
            hoveredLever={hoveredLever}
            hoveredRoute={hoveredRoute}
            hoveredBlock={hoveredBlock}
            showRoutes={showRoutes}
            showSignals={showSignals}
            showTrackNames={showTrackNames}
            showSelectionFrames={showSelectionFrames}
            showBlocks={showBlocks}
            showStopMarkers={showStopMarkers}
            mode={mode}
            debug={debug}
            onScale={setMapScale}
            onSelect={select}
            onCommand={(c) => {
              command(c);
              setMode('select');
            }}
            consistId={consist?.id}
            controls={controls}
          />
          {optionsOpen && (
            <>
              <button
                type="button"
                className="view-options-backdrop"
                aria-label="Optionen außerhalb schließen"
                tabIndex={-1}
                onClick={() => setOptionsOpen(false)}
              />
              <div
                className="view-options"
                id="view-options"
                role="dialog"
                aria-label="Ansicht & Stellwerk"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setOptionsOpen(false);
                }}
              >
                <header>
                  <h2>Ansicht & Stellwerk</h2>
                  <button
                    autoFocus
                    aria-label="Ansichtsoptionen schließen"
                    onClick={() => setOptionsOpen(false)}
                  >
                    ×
                  </button>
                </header>
                <InterlockingMode
                  state={state}
                  command={command}
                  label="Stellwerksbedienung im Optionenfenster"
                />
                <div className="view-options-toggles">
                  <button
                    type="button"
                    className="view-toggle"
                    role="switch"
                    aria-label="Auswahlrahmen anzeigen"
                    aria-checked={showSelectionFrames}
                    onClick={() => setShowSelectionFrames(!showSelectionFrames)}
                  >
                    <span>Auswahlrahmen · Stellwerke / Fahrzeuge</span>
                    <i className="toggle-track" aria-hidden="true">
                      <i />
                    </i>
                  </button>
                  <button
                    type="button"
                    className="view-toggle"
                    role="switch"
                    aria-label="Fahrstraßen bei Hover hervorheben"
                    aria-checked={showRoutes}
                    onClick={() => setShowRoutes(!showRoutes)}
                  >
                    <span>Fahrstraße bei Hover</span>
                    <i className="toggle-track" aria-hidden="true">
                      <i />
                    </i>
                  </button>
                  <button
                    type="button"
                    className="view-toggle"
                    role="switch"
                    aria-label="Signale und Weichen bei Hover hervorheben"
                    aria-checked={showSignals}
                    onClick={() => setShowSignals(!showSignals)}
                  >
                    <span>Signale / Weichen bei Hover</span>
                    <i className="toggle-track" aria-hidden="true">
                      <i />
                    </i>
                  </button>
                  <button
                    type="button"
                    className="view-toggle"
                    role="switch"
                    aria-label="Gleisnamen anzeigen"
                    aria-checked={showTrackNames}
                    onClick={() => setShowTrackNames(!showTrackNames)}
                  >
                    <span>Gleisnamen</span>
                    <i className="toggle-track" aria-hidden="true">
                      <i />
                    </i>
                  </button>
                  <button
                    type="button"
                    className="view-toggle"
                    role="switch"
                    aria-label="Blockabschnitte und Signalmarker anzeigen"
                    aria-checked={showBlocks}
                    title="Blöcke, begrenzt durch Hauptsignale und Grenzzeichen: grün frei, gelb reserviert, rot besetzt. Querstriche markieren Signalstandorte."
                    onClick={() => setShowBlocks(!showBlocks)}
                  >
                    <span>Blockabschnitte</span>
                    <i className="toggle-track" aria-hidden="true">
                      <i />
                    </i>
                  </button>
                  <button
                    type="button"
                    className="view-toggle"
                    role="switch"
                    aria-label="Haltetafeln und Prellböcke anzeigen"
                    aria-checked={showStopMarkers}
                    title="Halttafeln (H) am Bahnsteig, Rangierhalttafeln (Ra 10) und Prellböcke mit Haltscheibe (Sh 2)."
                    onClick={() => setShowStopMarkers(!showStopMarkers)}
                  >
                    <span>Haltetafeln</span>
                    <i className="toggle-track" aria-hidden="true">
                      <i />
                    </i>
                  </button>
                </div>
                <p>
                  Hervorhebungen gelten im ausgewählten Stellwerk beim
                  Überfahren der jeweiligen Hebel und Fahrstraßenschalter.
                </p>
              </div>
            </>
          )}
          <div className="map-heading">
            <span className="eyebrow">BETRIEBSSTELLE 01</span>
            <h1>Ein Bahnhof. Viele Wege.</h1>
            <p>Wagen zustellen. Züge zusammenstellen.</p>
          </div>
          <div className="map-badge">
            <span className="live-dot" />
            {state.paused ? 'Simulation pausiert' : 'Betrieb läuft'}
            <span className="map-badge-line" />
            {moving} {moving === 1 ? 'Fahrt' : 'Fahrten'} aktiv
          </div>
          <div className="map-legend">
            <span>
              <i className="legend-line" />
              Gleisnetz
            </span>
            <span>
              <i className="legend-dot" />
              Weiche
            </span>
            <span>
              <i className="legend-vehicle" />
              Fahrzeug
            </span>
          </div>
          <div className="zoom-controls">
            <button
              aria-label="Vergrößern"
              onClick={() => controls.current?.zoom(1.25)}
            >
              <Plus size={17} />
            </button>
            <button
              aria-label="Verkleinern"
              onClick={() => controls.current?.zoom(0.8)}
            >
              <Minus size={17} />
            </button>
            <span />
            <button
              aria-label="Ansicht zurücksetzen"
              onClick={() => controls.current?.fit()}
            >
              <Crosshair size={17} />
            </button>
          </div>
          <div
            className={`map-instruction ${mode === 'route' ? 'highlight' : ''}`}
          >
            <span className="instruction-icon">
              {mode === 'route' ? <Flag size={17} /> : <Hand size={17} />}
            </span>
            {mode === 'route' ? (
              <>
                <b>Fahrziel wählen</b>
                <span>Auf einen Punkt im Gleisnetz klicken</span>
                <button
                  aria-label="Zielauswahl abbrechen"
                  onClick={() => setMode('select')}
                >
                  <X size={15} />
                </button>
              </>
            ) : (
              <>
                <b>Karte erkunden</b>
                <span>Ziehen zum Verschieben · Mausrad zum Zoomen</span>
              </>
            )}
          </div>
          <div className="scale">
            <span />
            {mapScale} m
          </div>
        </section>
        <aside className="inspector">
          <div className="panel-heading">
            <span className="eyebrow">
              {tab === 'fahrzeuge'
                ? 'FAHRZEUGVERWALTUNG'
                : tab === 'handbuch'
                  ? 'BETRIEBSHANDBUCH'
                  : 'BETRIEBSLEITSTELLE'}
            </span>
            <span className="panel-status">
              <span />
              ONLINE
            </span>
          </div>
          {tab === 'auftraege' ? (
            <CargoPanel
              state={state}
              command={command}
              controls={controls}
              selectVehicle={(id) => select({ kind: 'vehicle', id })}
            />
          ) : tab === 'uebergabe' ? (
            <>
              <div
                className="traffic-tabs"
                role="tablist"
                aria-label="Streckendienste"
              >
                <button
                  role="tab"
                  aria-selected={trafficTab === 'freight'}
                  onClick={() => setTrafficTab('freight')}
                >
                  Güterübergabe
                </button>
                <button
                  role="tab"
                  aria-selected={trafficTab === 'passenger'}
                  onClick={() => setTrafficTab('passenger')}
                >
                  Personenverkehr
                </button>
              </div>
              {trafficTab === 'freight' ? (
                <FreightPanel
                  state={state}
                  command={command}
                  controls={controls}
                />
              ) : (
                <PassengerPanel
                  state={state}
                  command={command}
                  controls={controls}
                />
              )}
            </>
          ) : tab === 'handbuch' ? (
            <div className="panel-content handbook">
              <h2>Willkommen in Falkenried.</h2>
              <p>
                Hier zählt jeder einzelne Wagen. Übernimm die Rangierlok und
                stelle deine erste Wagengruppe um.
              </p>
              <ol>
                <li>
                  Stellwerk Falkenried West öffnen: W01 auf Gleisharfe und W02
                  auf Gleis 2 stellen. Danach Lok auswählen.
                </li>
                <li>
                  „Fahrziel setzen“ wählen, auf Gleis 2 hinter die Wagen
                  klicken. Die Lok fährt bei freiem Fahrweg los und hält vor der
                  Wagengruppe.
                </li>
                <li>
                  Nach dem Halt „Ankuppeln“ und anschließend „Richtung wechseln“
                  wählen. Nun zieht die Lok die Wagen zurück.
                </li>
                <li>
                  Über W02 und W01 hinaus bis in die westliche Zufahrt fahren.
                  Der letzte Wagen muss die Weichen räumen.
                </li>
                <li>
                  W02 auf Fortsetzung stellen und W08 auf Gleis 3 belassen.
                  Richtung wechseln und die Wagen hineinschieben.
                </li>
                <li>
                  In der Verbandliste hinter dem dritten Wagen trennen. Die
                  abgestellten Wagen bleiben im Gleis.
                </li>
              </ol>
              <p>
                Die Lok beschleunigt und bremst selbstständig. Fahrstraßen
                verriegeln Weichen bis hinter den letzten Wagen. Danach kann die
                Fahrstraße auch während der Fahrt aufgelöst werden. Am Ziel wird
                sie automatisch freigegeben. „Anhalten“ löst eine
                Betriebsbremsung aus. Ziele hinter der aktuellen Fahrtrichtung
                erfordern einen Richtungswechsel.
              </p>
              <button
                className="secondary full"
                onClick={() => {
                  select({ kind: 'vehicle', id: 'lok-01' });
                }}
              >
                <TrainFront size={15} />
                Lokomotive auswählen
              </button>
            </div>
          ) : tab === 'fahrzeuge' ? (
            <div className="panel-content">
              <h2>
                Dein Fahrzeugpark{' '}
                <span className="muted">
                  {String(Object.keys(state.vehicles).length).padStart(2, '0')}
                </span>
              </h2>
              <p className="panel-description">
                Lokomotiven und Wagen im Betriebsdienst.
              </p>
              <div className="fleet-list">
                {Object.values(state.vehicles).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => select({ kind: 'vehicle', id: v.id })}
                  >
                    <span className={`fleet-icon ${v.kind}`}>
                      {v.kind === 'locomotive' ? (
                        <TrainFront size={20} />
                      ) : (
                        <Truck size={20} />
                      )}
                    </span>
                    <span>
                      <b>
                        {v.kind === 'locomotive'
                          ? v.id === 'g8-01'
                            ? 'Schlepptenderlok G 8.1'
                            : v.id === 't11-01'
                              ? 'Tenderlok T 11'
                              : 'Tenderlok T 3'
                          : v.id.replace('wagen-', 'Wagen ')}
                      </b>
                      <small>
                        {v.kind === 'locomotive' ? v.number : v.model}
                      </small>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {vehicle && consist ? (
                <>
                  <div className="vehicle-title">
                    <span className="type-pill">
                      {vehicle.kind === 'locomotive'
                        ? 'DAMPFLOKOMOTIVE · UM 1920'
                        : vehicle.kind === 'coach'
                          ? 'PERSONENWAGEN · UM 1920'
                          : 'GÜTERWAGEN'}
                    </span>
                    <h2>
                      {vehicle.kind === 'locomotive'
                        ? vehicle.id === 'g8-01'
                          ? 'Schlepptenderlok G 8.1'
                          : vehicle.id === 't11-01'
                            ? 'Tenderlok T 11'
                            : 'Tenderlok T 3'
                        : vehicle.model.split(' · ')[0]}
                    </h2>
                    <p>
                      {vehicle.number}
                      <span className="status-tag">
                        {consist.offstage
                          ? 'Außerhalb'
                          : consist.speed > 0
                            ? 'In Fahrt'
                            : 'Bereit'}
                      </span>
                    </p>
                  </div>
                  <VehiclePortrait vehicle={vehicle} />
                  <div className="panel-content vehicle-details">
                    <div className="section-title">
                      FAHRZEUGSTATUS
                      <span className="tiny-dot" />
                    </div>
                    <dl className="specs">
                      <div>
                        <dt>Geschwindigkeit</dt>
                        <dd>
                          {(consist.speed * 3.6).toFixed(0)} <small>km/h</small>
                        </dd>
                      </div>
                      <div>
                        <dt>Beschleunigung</dt>
                        <dd data-testid="acceleration">
                          {consist.acceleration.toFixed(2)} <small>m/s²</small>
                        </dd>
                      </div>
                      <div>
                        <dt>Bremsweg</dt>
                        <dd data-testid="braking-distance">
                          {brakingDistance(consist.speed).toFixed(1)}{' '}
                          <small>m</small>
                        </dd>
                      </div>
                      <div>
                        <dt>Technischer Zustand</dt>
                        <dd>
                          <span className="condition-dot" />
                          {vehicle.condition.toFixed(1)} <small>%</small>
                        </dd>
                      </div>
                      <div>
                        <dt>
                          {vehicle.kind === 'locomotive'
                            ? 'Kohlevorrat'
                            : 'Ladung'}
                        </dt>
                        <dd>
                          {vehicle.kind === 'locomotive'
                            ? `${Math.round(vehicle.fuel)} kg`
                            : `${vehicle.cargo} · ${vehicle.load.toFixed(1)} t`}
                        </dd>
                      </div>
                      {vehicle.kind === 'locomotive' && (
                        <div>
                          <dt>Wasservorrat</dt>
                          <dd>{Math.round(vehicle.water)} l</dd>
                        </div>
                      )}
                      <div>
                        <dt>Gesamtmasse</dt>
                        <dd>{(vehicle.weight + vehicle.load).toFixed(1)} t</dd>
                      </div>
                      <div>
                        <dt>Standort</dt>
                        <dd>
                          {
                            state.network.edges[
                              vehiclePoses(state).find(
                                (p) => p.id === vehicle.id,
                              )!.edgeId
                            ].name.split(' · ')[0]
                          }
                        </dd>
                      </div>
                    </dl>
                    <CargoDetails
                      state={state}
                      consist={consist}
                      command={command}
                    />
                    {automatic && (
                      <div
                        className="type-pill"
                        role="status"
                        aria-label="Betriebsart des Streckendienstes"
                        data-movement-mode={consist.movementMode}
                      >
                        {consist.movementMode === 'train'
                          ? 'Zugfahrt · gesamter Verband'
                          : 'Rangierfahrt · Umsetzen / Kuppeln'}
                      </div>
                    )}
                    {powered && (
                      <div
                        className="movement-mode"
                        role="group"
                        aria-label="Betriebsart"
                      >
                        <button
                          className={
                            consist.movementMode === 'shunt' ? 'active' : ''
                          }
                          aria-pressed={consist.movementMode === 'shunt'}
                          disabled={
                            automatic ||
                            handling ||
                            !!reservation ||
                            !!consist.service
                          }
                          onClick={() =>
                            command({
                              type: 'movementMode',
                              consistId: consist.id,
                              mode: 'shunt',
                            })
                          }
                        >
                          Rangierfahrt
                        </button>
                        <button
                          className={
                            consist.movementMode === 'train' ? 'active' : ''
                          }
                          aria-pressed={consist.movementMode === 'train'}
                          disabled={
                            automatic ||
                            handling ||
                            !!reservation ||
                            !!consist.service
                          }
                          onClick={() =>
                            command({
                              type: 'movementMode',
                              consistId: consist.id,
                              mode: 'train',
                            })
                          }
                        >
                          Zugfahrt
                        </button>
                      </div>
                    )}
                    <p className="subtle">
                      {consist.movementMode === 'shunt'
                        ? 'Gleissperrsignale geben den gesicherten Rangierweg frei. Hauptsignale bleiben auf Hp 0.'
                        : 'Hauptsignale geben die Zugfahrstraße frei. Der gesamte Fahrweg muss frei von Fahrzeugen sein.'}
                    </p>
                    {vehicle.kind === 'locomotive' && !automatic && (
                      <details className="depot-service">
                        <summary>Lokdienst · Reparatur und Versorgung</summary>
                        <p className="subtle">
                          Kleiner Lokschuppen mit Kohlebansen und Wasserkran.
                          Wasser gibt es auch am Bahnsteigkran. Für Kohle und
                          Reparatur die Lok ohne Wagen zum Versorgungsstand im
                          Schuppengleis fahren und dort anhalten.
                        </p>
                        <button
                          className="secondary full"
                          onClick={() =>
                            controls.current?.focus({ x: -180, y: 465 })
                          }
                        >
                          Lokstation zeigen
                        </button>
                        <button
                          className="secondary full"
                          onClick={() =>
                            controls.current?.focus({ x: 600, y: 350 })
                          }
                        >
                          Bahnsteig und Wasserkran zeigen
                        </button>
                        <button
                          className="secondary full"
                          disabled={
                            automatic ||
                            handling ||
                            !!reservation ||
                            !!consist.service
                          }
                          onClick={() => {
                            command({
                              type: 'movementMode',
                              consistId: consist.id,
                              mode: 'shunt',
                            });
                            command({
                              type: 'driveTo',
                              consistId: consist.id,
                              edgeId: 'depot',
                              distance:
                                state.network.edges.depot.geometry.length - 20,
                            });
                          }}
                        >
                          Fahrziel Lokschuppen
                        </button>
                        <p className="subtle">
                          Von der Westzufahrt westwärts fahren; W07 auf
                          Lokschuppen stellen. Versorgung im hinteren
                          Gleisabschnitt.
                        </p>
                        {consist.service ? (
                          <p role="status">
                            {consist.status} · noch{' '}
                            {Math.ceil(consist.service.remaining)} s
                            Betriebszeit
                          </p>
                        ) : (
                          <p className="subtle">
                            {(canService(state, consist) &&
                              canService(state, consist, 'water')) ??
                              'Lok am Versorgungsstand bereit.'}
                          </p>
                        )}
                        <div className="service-actions">
                          <button
                            className="secondary"
                            disabled={!!canService(state, consist)}
                            onClick={() =>
                              command({
                                type: 'service',
                                consistId: consist.id,
                                kind: 'coal',
                              })
                            }
                          >
                            Bekohlen · 30 s
                          </button>
                          <button
                            className="secondary"
                            disabled={!!canService(state, consist, 'water')}
                            onClick={() =>
                              command({
                                type: 'service',
                                consistId: consist.id,
                                kind: 'water',
                              })
                            }
                          >
                            Wasser fassen · 45 s
                          </button>
                          <button
                            className="secondary"
                            disabled={!!canService(state, consist)}
                            onClick={() =>
                              command({
                                type: 'service',
                                consistId: consist.id,
                                kind: 'repair',
                              })
                            }
                          >
                            Reparieren · 120 s
                          </button>
                        </div>
                      </details>
                    )}
                    <div className="section-title">
                      {automatic
                        ? 'AUTOMATISCHER STRECKENDIENST'
                        : 'FAHRAUFTRAG'}
                      <Settings2 size={13} />
                    </div>
                    <div
                      className={`order-status ${consist.target !== null ? 'running' : ''}`}
                    >
                      <span className="status-symbol">
                        {consist.target !== null ? (
                          <Navigation size={16} />
                        ) : (
                          <Check size={16} />
                        )}
                      </span>
                      <span>
                        <b>{consist.status}</b>
                        <small>
                          {consist.target !== null
                            ? reservation?.phase === 'set'
                              ? 'Fahrstraße verriegelt · wartet auf Signalfreigabe'
                              : 'Fahrt entlang des Gleisnetzes'
                            : reservation?.phase === 'held'
                              ? 'Fahrstraße vor dem nächsten Manöver auflösen'
                              : 'Warte auf nächsten Auftrag'}
                        </small>
                      </span>
                    </div>
                    {consist.journey && (
                      <p
                        className="planned-destination"
                        data-testid="journey-goal"
                      >
                        Fahrauftrag:{' '}
                        {state.network.edges[consist.journey.edgeId].name} ·{' '}
                        {consist.journey.distance.toFixed(0)} m. Weiterfahrt
                        erfolgt nach Signalfreigabe automatisch.
                      </p>
                    )}
                    {consist.plan && !consist.journey && (
                      <button
                        className="primary full set-route"
                        disabled={!!reservation}
                        onClick={() =>
                          command({ type: 'setRoute', consistId: consist.id })
                        }
                      >
                        <LockKeyhole size={15} />
                        Fahrstraße festlegen
                      </button>
                    )}
                    {reservation && (!automatic || operator) && (
                      <ReleaseRoute
                        autoStart={!!consist.journey}
                        route={reservation}
                        command={command}
                      />
                    )}
                    <button
                      className="primary full"
                      disabled={
                        !powered ||
                        automatic ||
                        handling ||
                        consist.target !== null ||
                        !!reservation ||
                        !!consist.service
                      }
                      onClick={() =>
                        setMode(mode === 'route' ? 'select' : 'route')
                      }
                    >
                      <MapPin size={16} />
                      {mode === 'route'
                        ? 'Ziel auf der Karte wählen'
                        : 'Fahrziel setzen'}
                      <ArrowRight size={16} />
                    </button>
                    <div className="action-grid">
                      <button
                        className="secondary"
                        disabled={
                          automatic ||
                          handling ||
                          consist.target !== null ||
                          !!reservation ||
                          !!consist.service
                        }
                        onClick={() =>
                          command({ type: 'reverse', consistId: consist.id })
                        }
                      >
                        <ArrowDownUp size={15} />
                        Richtung wechseln
                      </button>
                      <button
                        className="secondary"
                        disabled={
                          automatic ||
                          (!consist.journey && reservation?.phase !== 'active')
                        }
                        onClick={() =>
                          command({ type: 'stop', consistId: consist.id })
                        }
                      >
                        <Square size={12} />
                        {consist.target !== null
                          ? 'Anhalten'
                          : 'Fahrauftrag abbrechen'}
                      </button>
                      <button
                        className="secondary"
                        disabled={
                          !powered ||
                          automatic ||
                          handling ||
                          consist.target !== null ||
                          !!reservation ||
                          !!consist.service
                        }
                        onClick={() =>
                          command({ type: 'couple', consistId: consist.id })
                        }
                      >
                        <Link2 size={15} />
                        Ankuppeln
                      </button>
                      <button
                        className="secondary"
                        disabled={
                          consist.vehicleIds.length < 2 ||
                          automatic ||
                          handling ||
                          consist.target !== null ||
                          !!reservation
                        }
                        onClick={() =>
                          command({
                            type: 'split',
                            consistId: consist.id,
                            after:
                              consist.vehicleIds.indexOf(vehicle.id) + 1 <
                              consist.vehicleIds.length
                                ? consist.vehicleIds.indexOf(vehicle.id) + 1
                                : consist.vehicleIds.length - 1,
                          })
                        }
                      >
                        <Unlink size={15} />
                        Abkuppeln
                      </button>
                    </div>
                    <div
                      className="route-summary"
                      data-testid="reservation-status"
                    >
                      <LockKeyhole size={14} />
                      <span>
                        {reservation ? (
                          <>
                            <b>
                              {reservation.released
                                ? `${reservation.id} aufgelöst · Restfahrweg gesichert`
                                : `${reservation.id} festgelegt`}
                            </b>
                            <small>
                              {reservation.sections.length} Gleisabschnitte ·{' '}
                              {reservation.switches
                                .map((l) => l.switchId)
                                .join(' · ') || 'ohne Weichen'}
                              {reservation.crossings.length > 0 &&
                                ` · ${reservation.crossings.map((l) => l.crossingId).join(' · ')}`}
                            </small>
                          </>
                        ) : (
                          <>
                            <b>Keine Fahrstraße festgelegt</b>
                            <small>Reservierung erfolgt vor der Abfahrt</small>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="section-title consist-heading">
                      FAHRZEUGVERBAND
                      <span>
                        {consist.vehicleIds.length} Fzg. ·{' '}
                        {consistLength(state, consist).toFixed(0)} m
                      </span>
                    </div>
                    <div className="consist-list">
                      {consist.vehicleIds.map((id, i) => (
                        <div key={id}>
                          <button
                            className={id === vehicle.id ? 'selected' : ''}
                            onClick={() => select({ kind: 'vehicle', id })}
                          >
                            <span className="list-index">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            {state.vehicles[id].kind === 'locomotive' ? (
                              <TrainFront size={15} />
                            ) : (
                              <Truck size={15} />
                            )}
                            <span>
                              {state.vehicles[id].kind === 'locomotive'
                                ? id === 'g8-01'
                                  ? 'G 8.1'
                                  : id === 't11-01'
                                    ? 'T 11'
                                    : 'T 3'
                                : id.replace('wagen-', 'Wagen ')}
                            </span>
                            <small>{state.vehicles[id].length} m</small>
                          </button>
                          {i < consist.vehicleIds.length - 1 && (
                            <button
                              className="split-button"
                              title={`Nach Fahrzeug ${i + 1} trennen`}
                              aria-label={`Nach Fahrzeug ${i + 1} trennen`}
                              disabled={
                                automatic ||
                                handling ||
                                consist.target !== null ||
                                !!reservation
                              }
                              onClick={() =>
                                command({
                                  type: 'split',
                                  consistId: consist.id,
                                  after: i + 1,
                                })
                              }
                            >
                              <Scissors size={10} />
                              Hier trennen
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="quiet-note">
                      <Navigation size={13} />
                      Spitze oben · Fahrtrichtung vorwärts
                    </div>
                  </div>
                </>
              ) : interlocking ? (
                <InterlockingPanel
                  state={state}
                  box={interlocking}
                  onHover={setHoveredLever}
                  onRouteHover={setHoveredRoute}
                  onBlockHover={setHoveredBlock}
                  onNotice={notify}
                  command={command}
                  select={select}
                />
              ) : signal ? (
                <SignalPanel
                  state={state}
                  signal={signal}
                  command={command}
                  select={select}
                  focus={() =>
                    controls.current?.focus(signalPoint(state.network, signal))
                  }
                />
              ) : crossing ? (
                <div className="panel-content geometry-panel">
                  <span className="type-pill">
                    GLEISKREUZUNG · OHNE ABBIEGEN
                  </span>
                  <h2>{crossing.id} · Werkskreuzung</h2>
                  <p className="panel-description">
                    Zwei unabhängige Gleise kreuzen sich niveaugleich. Der
                    gemeinsame Kreuzungsbereich wird exklusiv gesichert.
                  </p>
                  <div className="crossing-diagram">
                    <svg
                      viewBox="0 0 180 110"
                      aria-label="Gleiskreuzung ohne Abzweig"
                    >
                      <path
                        d="M15 49H165 M15 61H165 M67 12L103 98 M79 12L115 98"
                        stroke="#84937b"
                        strokeWidth="3"
                        fill="none"
                      />
                      <path
                        d="M68 45H85 M95 65H112 M81 36L87 50 M96 60L102 74"
                        stroke="#bd9a57"
                        strokeWidth="2"
                        fill="none"
                      />
                    </svg>
                    <span>
                      {crossingLockReason(state, crossing.id) ||
                        'Kreuzungsbereich frei'}
                    </span>
                  </div>
                  <button
                    className="primary full"
                    onClick={() => controls.current?.focus(crossing.point)}
                  >
                    <Crosshair size={16} />
                    Kreuzung im Detail
                  </button>
                  <dl className="specs geometry-specs">
                    <div>
                      <dt>Kreuzungswinkel</dt>
                      <dd>
                        {(
                          (Math.acos(
                            Math.abs(
                              Math.cos(
                                crossing.members[0].angle -
                                  crossing.members[1].angle,
                              ),
                            ),
                          ) *
                            180) /
                          Math.PI
                        ).toFixed(1)}
                        °
                      </dd>
                    </div>
                    <div>
                      <dt>Spurweite</dt>
                      <dd>{TRACK_GAUGE.toFixed(3)} m</dd>
                    </div>
                    <div>
                      <dt>Gleisverbindungen</dt>
                      <dd>Nur gerade Durchfahrt</dd>
                    </div>
                  </dl>
                  <div className="section-title">GEKREUZTE GLEISE</div>
                  <div className="switch-list">
                    {crossing.members.map((m) => (
                      <button
                        key={m.edgeId}
                        onClick={() => select({ kind: 'track', id: m.edgeId })}
                      >
                        <GitBranch size={16} />
                        <span>{state.network.edges[m.edgeId].name}</span>
                        <ChevronRight size={14} />
                      </button>
                    ))}
                  </div>
                  <p className="subtle">
                    Radlenker und Herzstücke sind aus den Schienenlinien
                    abgeleitet. Die Freigabe erfolgt nach der hintersten
                    Fahrzeugkante außerhalb des Konfliktbereichs.
                  </p>
                </div>
              ) : sw ? (
                <div className="panel-content">
                  <span className="type-pill">WEICHENINSPEKTOR</span>
                  <h2>Weiche {sw.id}</h2>
                  <p className="panel-description">
                    Stamm ↔ aktiver Zweig. Direkte Fahrten zwischen den Zweigen
                    sind ausgeschlossen.
                  </p>
                  <div className="switch-diagram">
                    <WeichenLantern
                      reversed={sw.active === sw.branches[1]}
                      side={turnout?.side ?? 1}
                    />
                    <span>{state.network.edges[sw.active].name}</span>
                  </div>
                  <button
                    className="primary full"
                    disabled={!!switchLockReason(state, sw.id)}
                    onClick={() => command({ type: 'switch', switchId: sw.id })}
                  >
                    <GitBranch size={16} />
                    Weiche umstellen
                  </button>
                  <p className="subtle">
                    {switchLockReason(state, sw.id) ||
                      'Weiche frei. Belegung und Fahrstraßen werden vor dem Umstellen geprüft.'}
                  </p>
                  {turnout && (
                    <>
                      <div className="section-title">WEICHENGEOMETRIE</div>
                      <dl className="specs">
                        <div>
                          <dt>Abzweigradius (min.)</dt>
                          <dd>
                            {state.network.edges[
                              sw.branches[1]
                            ].geometry.minRadius?.toFixed(1)}{' '}
                            m
                          </dd>
                        </div>
                        <div>
                          <dt>Zungenlänge</dt>
                          <dd>{turnout.tongueLength} m</dd>
                        </div>
                        <div>
                          <dt>Herzstück ab Spitze</dt>
                          <dd>{turnout.frogDistances[0].toFixed(1)} m</dd>
                        </div>
                        <div>
                          <dt>Freimeldebereich</dt>
                          <dd>{turnout.clearance[sw.active].toFixed(1)} m</dd>
                        </div>
                        <div>
                          <dt>Spurweite</dt>
                          <dd>{TRACK_GAUGE.toFixed(3)} m</dd>
                        </div>
                      </dl>
                      <button
                        className="secondary full geometry-focus"
                        onClick={() => controls.current?.focus(turnout.frog)}
                      >
                        <Crosshair size={15} />
                        Weiche im Detail
                      </button>
                    </>
                  )}
                  <div className="section-title">ALLE WEICHEN</div>
                  <div className="switch-list">
                    {state.network.switches.map((s) => (
                      <button
                        className={s.id === sw.id ? 'selected' : ''}
                        key={s.id}
                        onClick={() => select({ kind: 'switch', id: s.id })}
                      >
                        <GitBranch size={15} />
                        <b>{s.id}</b>
                        <span>
                          {state.network.edges[s.active].name.split(' · ')[0]}
                        </span>
                        <ChevronRight size={14} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : edge ? (
                <div className="panel-content">
                  <span className="type-pill">GLEISINSPEKTOR</span>
                  <h2>{edge.name}</h2>
                  <dl className="specs">
                    <div>
                      <dt>Gleislänge</dt>
                      <dd>{edge.geometry.length.toFixed(1)} m</dd>
                    </div>
                    <div>
                      <dt>Geschwindigkeitslimit</dt>
                      <dd>{edge.speedLimit * 3.6} km/h</dd>
                    </div>
                    <div>
                      <dt>Kurvenradius (min.)</dt>
                      <dd>
                        {edge.geometry.minRadius === null
                          ? 'Gerade'
                          : `${edge.geometry.minRadius.toFixed(1)} m`}
                      </dd>
                    </div>
                    <div>
                      <dt>Kurvensegmente</dt>
                      <dd>{edge.geometry.segments.length}</dd>
                    </div>
                    <div>
                      <dt>Spurweite</dt>
                      <dd>{TRACK_GAUGE.toFixed(3)} m</dd>
                    </div>
                    <div>
                      <dt>Belegung</dt>
                      <dd>
                        {
                          new Set(
                            occupancy(state)
                              .filter((o) => o.edgeId === edge.id)
                              .map((o) => o.vehicleId),
                          ).size
                        }{' '}
                        Fahrzeuge
                      </dd>
                    </div>
                  </dl>

                  <button
                    className="secondary full"
                    onClick={() => select({ kind: 'vehicle', id: 'lok-01' })}
                  >
                    <TrainFront size={15} />
                    Lokomotive auswählen
                  </button>
                </div>
              ) : (
                <div className="panel-content empty-selection">
                  <MousePointer2 size={35} />
                  <h2>Den Betrieb im Blick.</h2>
                  <p>
                    Wähle ein Fahrzeug, ein Gleis oder eine Weiche auf der
                    Karte.
                  </p>
                  <button
                    className="primary full"
                    onClick={() => select({ kind: 'vehicle', id: 'lok-01' })}
                  >
                    <TrainFront size={16} />
                    Rangierlok auswählen
                  </button>
                </div>
              )}
            </>
          )}
          <div className="panel-footer">
            <Factory size={15} />
            <span>Einzelwagenverkehr beginnt hier.</span>
            <button
              aria-label="Rangieranleitung öffnen"
              onClick={() => setTab('handbuch')}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </aside>
      </main>
      {logOpen && (
        <div className="event-log">
          <div className="section-title">
            BETRIEBSPROTOKOLL
            <button
              aria-label="Protokoll schließen"
              onClick={() => setLogOpen(false)}
            >
              <X size={14} />
            </button>
          </div>
          {state.events.toReversed().map((e) => (
            <div key={e.id} className={e.kind}>
              <time>{clock(e.time)}</time>
              <span>{e.message}</span>
            </div>
          ))}
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
      {error && (
        <div className="toast error" role="alert">
          {error}
        </div>
      )}
      {help && (
        <div className="modal-backdrop" onClick={() => setHelp(false)}>
          <section
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Bedienhilfe"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              aria-label="Hilfe schließen"
              onClick={() => setHelp(false)}
            >
              <X size={20} />
            </button>
            <span className="eyebrow">DEINE ERSTE RANGIERFAHRT</span>
            <h2>Jeder Wagen hat seinen Weg.</h2>
            <p>
              Falkenried ist dein kleiner Rangierbahnhof. Die Simulation bewegt
              jedes Fahrzeug auf dem tatsächlichen Gleisnetz.
            </p>
            <div className="help-steps">
              <div>
                <MousePointer2 />
                <b>Auswählen</b>
                <p>
                  Klicke auf Fahrzeuge, Gleise oder die hellen Weichensymbole.
                </p>
              </div>
              <div>
                <GitBranch />
                <b>Fahrweg stellen</b>
                <p>
                  W01 führt in die Gleisharfe, W02 zur Wagengruppe auf Gleis 2.
                  Stelle beide Weichen im Inspektor.
                </p>
              </div>
              <div>
                <Navigation />
                <b>Fahren & kuppeln</b>
                <p>
                  Wähle die Lok und setze das Ziel hinter die Wagen. Nach dem
                  Halt kannst du ankuppeln.
                </p>
              </div>
            </div>
            <p className="subtle">
              Karte mit gedrückter Maustaste verschieben, mit dem Mausrad
              zoomen. Mit „Richtung wechseln“ wird aus Schieben ein Ziehen. Ein
              lokaler Spielstand bleibt nach dem Schließen des Browsers
              erhalten.
            </p>
            <button
              className="primary full"
              onClick={() => {
                setHelp(false);
                setTab('handbuch');
              }}
            >
              Rangieranleitung öffnen
              <ArrowRight size={16} />
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
