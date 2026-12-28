import { useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  X,
  Expand,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import station from '../../rendering/assets/promotion/bahnhof.webp';
import box from '../../rendering/assets/promotion/stellwerk.webp';
import signals from '../../rendering/assets/promotion/signale.webp';
import quarry from '../../rendering/assets/promotion/schotterwerk.webp';
import evening from '../../rendering/assets/promotion/abend.webp';

const scenes = [
  {
    image: station,
    focusX: 0.9,
    title: 'Ein Halt in Falkenried',
    text: 'Eine T 11 hält am Bahnsteig. Zwischen den Abteilwagen und dem Güterschuppen warten Reisende auf die Abfahrt.',
    alt: 'Preußische T 11 mit Gepäck- und Abteilwagen am Bahnsteig gegenüber dem Güterschuppen.',
  },
  {
    image: box,
    focusX: 0.45,
    title: 'Hier laufen die Drähte zusammen',
    text: 'Das westliche Stellwerk mit mechanischen Drahtzügen direkt an der Gleisharfe.',
    alt: 'Stellwerk Falkenried West mit Ziegelfassade, Hebelraum, Spannwerken und Drahtzugkanälen neben den Gleisen.',
  },
  {
    image: signals,
    focusX: 0.42,
    title: 'Klare Zeichen an der Strecke',
    text: 'An der Blockstelle Westhafen steht ein Formsignal für jede Fahrtrichtung.',
    alt: 'Zwei Formsignale neben der Backstein-Blockstelle Westhafen und einer Telegraphenleitung.',
  },
  {
    image: quarry,
    focusX: 0.62,
    title: 'Arbeit für die Rangierlok',
    text: 'Die T 3 rangiert drei offene Wagen am Schotterwerk. Der mittlere Wagen ist bereits beladen.',
    alt: 'T 3 neben der Verladeanlage mit drei offenen Güterwagen und sichtbarem Schotter im mittleren Wagen.',
  },
  {
    image: evening,
    focusX: 0.24,
    title: 'Feierabend in Falkenried',
    text: 'Am Abend fällt Licht aus den Fenstern des Empfangsgebäudes. Die Laternen am Bahnsteig leuchten bereits.',
    alt: 'Bahnhof Falkenried am Abend mit erleuchteten Fenstern im Empfangsgebäude und warmen Lichtkegeln der Bahnsteiglaternen.',
  },
];

type Scene = (typeof scenes)[number];

function SceneCard({ index, open }: { index: number; open: () => void }) {
  const scene = scenes[index];
  return (
    <figure className="landing-scene-card">
      <button
        type="button"
        onClick={open}
        aria-label={`Bild vergrößern: ${scene.title}`}
      >
        <img
          src={scene.image}
          width="1200"
          height="630"
          loading="lazy"
          decoding="async"
          alt={scene.alt}
        />
        <span className="landing-scene-expand">
          <Expand size={16} aria-hidden="true" />
          Vergrößern
        </span>
      </button>
      <SceneCaption scene={scene} index={index} />
    </figure>
  );
}

function SceneCaption({ scene, index }: { scene: Scene; index: number }) {
  return (
    <figcaption>
      <span className="landing-scene-number">0{index + 1}</span>
      <div>
        <h3>{scene.title}</h3>
        <p>{scene.text}</p>
      </div>
    </figcaption>
  );
}

type SlideProps = {
  scene: Scene;
  move: (step: number) => void;
  zoom: boolean;
};

function useSwipe(move: SlideProps['move']) {
  const start = useRef<React.Touch | null>(null);
  return {
    onTouchStart(event: React.TouchEvent) {
      start.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(event: React.TouchEvent) {
      const first = start.current;
      start.current = null;
      if (!first) return;
      const last = event.changedTouches[0];
      const dx = last.clientX - first.clientX;
      const dy = last.clientY - first.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx > 0 ? -1 : 1);
    },
  };
}

function Slide({ scene, move, zoom }: SlideProps) {
  const frame = useRef<HTMLDivElement>(null);
  const swipe = useSwipe(move);
  useLayoutEffect(() => {
    const view = frame.current!;
    view.scrollLeft = view.scrollWidth * scene.focusX - view.clientWidth / 2;
    view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
  }, [zoom, scene]);
  return (
    <div
      className="scene-frame"
      data-zoom={zoom}
      ref={frame}
      tabIndex={zoom ? 0 : -1}
      {...(zoom ? {} : swipe)}
    >
      <img
        src={scene.image}
        width="1200"
        height="630"
        alt={scene.alt}
        draggable={false}
      />
    </div>
  );
}

function SceneViewer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const move = (step: number) =>
    setIndex((i) =>
      i === null ? null : (i + step + scenes.length) % scenes.length,
    );
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  return (
    <>
      <div className="landing-scenes-grid">
        {scenes.map((scene, i) => (
          <SceneCard key={scene.title} index={i} open={() => open(i)} />
        ))}
      </div>
      <GalleryDialog
        dialog={dialog}
        index={index}
        move={move}
        clear={() => setIndex(null)}
      />
    </>
  );
}

type ViewerProps = {
  index: number | null;
  clear: () => void;
  move: (step: number) => void;
  dialog: React.RefObject<HTMLDialogElement | null>;
};

function useGalleryZoom({ move, clear }: ViewerProps) {
  const [zoom, setZoom] = useState(false);
  const navigate = (step: number) => {
    setZoom(false);
    move(step);
  };
  const close = () => {
    setZoom(false);
    clear();
  };
  return { zoom, navigate, close, toggle: () => setZoom(!zoom) };
}

function GalleryDialog(props: ViewerProps) {
  const { dialog, index } = props;
  const { zoom, navigate, close, toggle } = useGalleryZoom(props);
  return (
    <dialog
      className="scene-viewer"
      ref={dialog}
      onClose={close}
      aria-label="Einblicke aus dem Spiel"
      onKeyDown={(event) => {
        if (zoom) return;
        if (event.key === 'ArrowRight') navigate(1);
        if (event.key === 'ArrowLeft') navigate(-1);
      }}
    >
      <ViewerTools
        zoom={zoom}
        toggle={toggle}
        close={() => dialog.current?.close()}
      />
      {index !== null && (
        <>
          <Slide scene={scenes[index]} move={navigate} zoom={zoom} />
          <SlideControls index={index} move={navigate} />
          <Thumbnails index={index} move={navigate} />
        </>
      )}
    </dialog>
  );
}

type ToolProps = { zoom: boolean; toggle: () => void; close: () => void };

function ViewerTools({ zoom, toggle, close }: ToolProps) {
  return (
    <div className="scene-tools">
      <button type="button" onClick={toggle}>
        {zoom ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
        {zoom ? 'Ganzes Bild' : 'Details ansehen'}
      </button>
      <button type="button" aria-label="Schließen" onClick={close}>
        <X />
      </button>
    </div>
  );
}

type NavigationProps = { index: number; move: (step: number) => void };

function Thumbnails({ index, move }: NavigationProps) {
  return (
    <div className="scene-thumbnails" role="group" aria-label="Bildauswahl">
      {scenes.map((scene, i) => (
        <button
          key={scene.title}
          type="button"
          aria-label={scene.title}
          aria-current={i === index ? 'true' : undefined}
          onClick={() => move(i - index)}
        >
          <img src={scene.image} alt="" width="1200" height="630" />
        </button>
      ))}
    </div>
  );
}

function SlideControls({ index, move }: NavigationProps) {
  return (
    <div className="scene-controls">
      <button
        type="button"
        aria-label="Vorheriges Bild"
        onClick={() => move(-1)}
      >
        <ArrowLeft />
      </button>
      <span aria-live="polite">
        {index + 1} / {scenes.length} · {scenes[index].title}
        <small>{scenes[index].text}</small>
      </span>
      <button type="button" aria-label="Nächstes Bild" onClick={() => move(1)}>
        <ArrowRight />
      </button>
    </div>
  );
}

function ScenesHeading() {
  return (
    <div className="landing-section-heading">
      <p className="landing-kicker">AUFNAHMEN AUS DEM SPIEL</p>
      <h2 id="scenes-title">
        Einblicke <em>in den Bahnbetrieb</em>
      </h2>
      <p>
        Drehe und neige die Kamera im Spiel, um die Weichenstraße zu überblicken
        oder den Lokomotiven aus der Nähe zuzusehen.
      </p>
    </div>
  );
}

export function Scenes() {
  return (
    <section
      id="einblicke"
      className="landing-scenes landing-width"
      aria-labelledby="scenes-title"
    >
      <ScenesHeading />
      <SceneViewer />
    </section>
  );
}
