import { addForestArtwork, loadForestArtwork } from './forest-art';
import {
  addTreeArtwork,
  loadTreeArtwork,
  updateTreeVisibility,
} from './tree-art';
import type { TreeKind } from './tree-art';
import { addSceneryArtwork, loadSceneryArtwork } from './scenery-art';
import { drawWireRuns, wireRuns } from './wires';
import type { RouteOption } from '../simulation/detected-routes';
import { useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { Command, GameState, Point, Selection } from '../shared/types';
import { nearest, sample } from '../simulation/geometry';
import type { SignalDrawing } from './signals';
import { drawSignals, signalPoint } from './signals';
import { drawBlocks } from './blocks';
import { SnapshotInterpolator } from './interpolation';
import { drawStopMarkers } from './stop-markers';
import { trackBlocks } from '../simulation/blocks';
import { curve, drawTongues, drawTrackwork } from './tracks/trackwork';
import { crossingLockReason, switchLockReason } from '../simulation/signalling';
import { occupancy } from '../simulation/track';
import { drawVehicleArtwork, loadVehicleArtwork } from './vehicle-art';
import {
  artPlacement,
  VEHICLE_ART_LAYOUTS,
  coupledArtworkPoses,
  containsVehicleArtwork,
  uprightArtworkTransform,
  vehicleArtKey,
  vehicleCouplingLinks,
} from './vehicle-art-layout';
export type MapControls = {
  zoom: (factor: number) => void;
  fit: () => void;
  focus: (point: Point) => void;
};
type Props = {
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
  showStopMarkers: boolean;
  mode: 'select' | 'route';
  debug: boolean;
  onScale: (meters: number) => void;
  onSelect: (s: Selection) => void;
  onCommand: (c: Command) => void;
  consistId?: string;
  controls: { current: MapControls | null };
};
const trackNameplates = [
  { id: 'g4', text: 'Gl4 · Übergabe III', x: 660, y: 286 },
  { id: 'g3', text: 'Gl3 · Übergabe II', x: 660, y: 309 },
  { id: 'g2', text: 'Gl2 · Übergabe I', x: 660, y: 326 },
  { id: 'g1', text: 'Gl1 · Durchfahrt', x: 660, y: 365 },
];
export function WorldView(props: Props) {
  const [renderError, setRenderError] = useState('');
  const plateLayer = useRef<HTMLDivElement>(null);
  const trackPlateLayer = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null),
    current = useRef(props);
  current.current = props;
  // Snapshots change on every tick; rebuild static geometry only when the
  // actual layout changes (including a live development update or migrated load).
  const layoutKey = JSON.stringify({
    edges: Object.values(props.state.network.edges).map((e) => [
      e.id,
      e.name,
      e.from,
      e.to,
      e.geometry.segments,
    ]),
    switches: props.state.network.switches.map((sw) => [
      sw.id,
      sw.nodeId,
      sw.stem,
      sw.branches,
    ]),
    signals: props.state.network.signals.map((s) => [
      s.id,
      s.kind,
      s.position,
      s.arms,
      s.interlockingId,
      s.distantFor,
    ]),
    boxes: props.state.network.interlockings,
  });
  useEffect(() => {
    const element = host.current!;
    let disposed = false;
    let app: Application | undefined;
    let cleanup = () => {};
    void (async () => {
      app = new Application();
      await app.init({
        resizeTo: element,
        background: '#9bac82',
        antialias: true,
        resolution: Math.min(devicePixelRatio, 2),
        autoDensity: true,
        preference: 'webgl',
      });
      const [vehicleArtwork, sceneryArtwork, treeArtwork, forestArtwork] =
        await Promise.all([
          loadVehicleArtwork(),
          loadSceneryArtwork(),
          loadTreeArtwork(),
          loadForestArtwork(),
        ]);
      element.dataset.sceneryArtCount = String(
        Object.values(sceneryArtwork).filter(Boolean).length,
      );
      element.dataset.vehicleArt = vehicleArtwork ? 'ready' : 'fallback';
      element.dataset.forestArtCount = String(
        Object.values(forestArtwork).filter(Boolean).length,
      );
      element.dataset.treeArtCount = String(
        Object.values(treeArtwork).filter(Boolean).length,
      );
      if (disposed) {
        app.destroy(true);
        return;
      }
      element.appendChild(app.canvas);
      const world = new Container(),
        terrain = new Graphics(),
        scenery = new Container(),
        woodland = new Container({
          isRenderGroup: true,
          eventMode: 'none',
          interactiveChildren: false,
        }),
        rails = new Graphics(),
        wires = new Graphics(),
        wireHighlights = new Graphics(),
        dynamic = new Container(),
        labels = new Container(),
        signalLayer = new Container();
      const signalDrawing: SignalDrawing = new Map();
      world.addChild(
        terrain,
        woodland,
        wires,
        wireHighlights,
        scenery,
        rails,
        labels,
        dynamic,
        signalLayer,
      );
      app.stage.addChild(world);
      const network = current.current.state.network;
      const runs = wireRuns(network);
      drawWireRuns(wires, runs);
      const treeObstacles = Object.values(network.edges).flatMap((edge) =>
        Array.from(
          { length: Math.ceil(edge.geometry.length / 8) + 1 },
          (_, i) =>
            sample(edge.geometry, Math.min(edge.geometry.length, i * 8)),
        ),
      );
      const label = (
        text: string,
        x: number,
        y: number,
        size = 11,
        color = '#344c3b',
        bold = false,
        layer = labels,
      ) => {
        const t = new Text({
          text,
          style: new TextStyle({
            fontFamily: 'Arial, sans-serif',
            fontSize: size,
            fill: color,
            fontWeight: bold ? '600' : '400',
            letterSpacing: bold ? 1.5 : 0.3,
          }),
        });
        t.position.set(x, y);
        layer.addChild(t);
      };
      let seed = current.current.state.seed;
      const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      terrain.rect(-2000, -2000, 5500, 5000).fill(0xa6b58c);
      // Fields, access roads, river and woodland use deterministic procedural geometry.
      terrain.poly([15, 55, 390, 35, 410, 195, 32, 220]).fill(0xbbbf8c);
      terrain.poly([50, 630, 400, 630, 455, 865, 0, 865]).fill(0xc0b78a);
      terrain.poly([880, 640, 1380, 670, 1500, 880, 820, 880]).fill(0xb7bd8c);
      for (let i = 0; i < 20; i++)
        terrain
          .moveTo(35, 65 + i * 7)
          .lineTo(390, 45 + i * 7)
          .stroke({ color: 0x9ca775, width: 1, alpha: 0.4 });
      for (let i = 0; i < 23; i++)
        terrain
          .moveTo(45 + i * 15, 640)
          .lineTo(95 + i * 15, 850)
          .stroke({ color: 0xa69b70, width: 1.5, alpha: 0.4 });
      terrain
        .moveTo(690, -80)
        .bezierCurveTo(700, 80, 900, 60, 870, 150)
        .bezierCurveTo(850, 200, 940, 230, 1060, 210)
        .bezierCurveTo(1270, 160, 1390, -20, 1600, 20)
        .stroke({ color: 0x899f7b, width: 39 });
      terrain
        .moveTo(690, -80)
        .bezierCurveTo(700, 80, 900, 60, 870, 150)
        .bezierCurveTo(850, 200, 940, 230, 1060, 210)
        .bezierCurveTo(1270, 160, 1390, -20, 1600, 20)
        .stroke({ color: 0x789f9d, width: 25 });
      const road = (p: number[]) => {
        terrain.poly(p, false).stroke({ color: 0x8e977e, width: 17 });
        terrain.poly(p, false).stroke({ color: 0xc9c6ae, width: 12 });
      };
      road([
        -30, 250, 180, 250, 280, 225, 520, 225, 810, 225, 960, 270, 1440, 270,
      ]);
      road([1160, 270, 1160, 590, 1800, 590]);
      road([1260, 270, 1260, 160]);
      const forestPatches = addForestArtwork(
        woodland,
        forestArtwork,
        treeObstacles,
        current.current.state.seed,
      );
      element.dataset.forestSpriteCount = String(forestPatches.length);
      let treeSpriteCount = 0;
      for (let i = 0; i < 3000 && treeSpriteCount < 1200; i++) {
        const x = random() * 1580 - 40,
          y = random() * 900 - 30;
        if (
          (y < 180 && x < 650) ||
          (y > 655 && x > 430 && x < 840) ||
          (x > 1420 && y > 300) ||
          (x < 160 && y > 405 && y < 590)
        ) {
          if (
            treeObstacles.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 18 ** 2)
          )
            continue;
          // Keep single trees at patch margins and in clearings, not beneath dense canopies.
          if (
            forestPatches.some(
              (patch) =>
                x > patch.left + 4 &&
                x < patch.right - 4 &&
                y > patch.top + 4 &&
                y < patch.bottom - 4,
            )
          )
            continue;
          const r = 4 + random() * 8;
          const kind = (['oak', 'linden', 'spruce'] as const)[
            Math.floor(random() * 3)
          ] as TreeKind;
          // Keep the access road and industrial buildings free of crowns.
          if (
            (x > 1140 && Math.abs(y - 590) < 16) ||
            (x > 1510 && x < 1660 && y > 420 && y < 520)
          )
            continue;
          if (
            addTreeArtwork(
              woodland,
              treeArtwork,
              kind,
              x,
              y,
              0.8 + (r - 4) / 20,
            )
          ) {
            treeSpriteCount++;
            continue;
          }
          terrain
            .circle(x + 2, y + 3, r + 1)
            .fill({ color: 0x4b6147, alpha: 0.18 });
          terrain
            .circle(x, y, r)
            .fill(
              [0x647d52, 0x6e865b, 0x58734d, 0x7d9162][
                (['oak', 'linden', 'spruce'] as const).indexOf(kind)
              ],
            );
          terrain
            .circle(x - 2, y - 2, r * 0.55)
            .fill({ color: 0xa0ad77, alpha: 0.23 });
        }
      }
      woodland.sortChildren();
      element.dataset.treeSpriteCount = String(treeSpriteCount);
      // Yard apron and buildings.
      terrain
        .roundRect(370, 288, 640, 72, 8)
        .fill({ color: 0xb8b8a0, alpha: 0.55 });
      // Low island platform beside the through road, with an inset edge.
      terrain.roundRect(520, 339, 180, 7, 1).fill(0xc8bf9f);
      terrain
        .moveTo(522, 345)
        .lineTo(698, 345)
        .stroke({ color: 0xe6dfc6, width: 1 });
      for (let x = 528; x < 696; x += 12)
        terrain
          .moveTo(x, 340)
          .lineTo(x, 344)
          .stroke({ color: 0xb1a78e, width: 0.35 });
      terrain.rect(540, 340, 7, 2).fill(0x776853);
      terrain.rect(665, 340, 7, 2).fill(0x776853);
      // Water crane at world x=600 (300m from the western main turnout).
      terrain.circle(600, 343, 2).fill(0x62756a);
      terrain
        .moveTo(600, 343)
        .lineTo(600, 350)
        .lineTo(603, 350)
        .stroke({ color: 0x405e56, width: 1.4 });
      terrain.circle(600, 343, 0.8).fill(0xc5c4a4);
      const building = (
        x: number,
        y: number,
        w: number,
        h: number,
        color: number,
      ) => {
        terrain.rect(x + 5, y + 5, w, h).fill({ color: 0x364735, alpha: 0.2 });
        terrain.rect(x, y, w, h).fill(color);
        terrain.rect(x + 3, y + 3, w - 6, h - 6).fill(0x90968b);
        terrain
          .moveTo(x + w / 2, y + 3)
          .lineTo(x + w / 2, y + h - 3)
          .stroke({ color: 0xc2c4b5, width: 0.7 });
      };
      // Small single-road brick engine shed: roof beside the service track,
      // open inspection road keeps the locomotive visible from above.
      terrain.roundRect(-340, 447, 85, 49, 3).fill(0xb7ad8e);
      building(-338, 446, 65, 17, 0x945f43);
      terrain.rect(-338, 482, 65, 7).fill(0x945f43);
      terrain
        .moveTo(-272, 463)
        .lineTo(-266, 457)
        .moveTo(-272, 482)
        .lineTo(-266, 488)
        .stroke({ color: 0x5d4939, width: 2 });
      // Coal bunker and pile.
      terrain.rect(-253, 486, 30, 18).fill(0x756653);
      terrain.rect(-250, 489, 24, 12).fill(0x393e35);
      for (let i = 0; i < 5; i++)
        terrain.circle(-247 + i * 5, 494, 3).fill(0x494c3e);
      // Water tank and swivelling water crane alongside the road.
      terrain.circle(-228, 430, 9).fill(0x687b75);
      terrain.circle(-228, 430, 6).fill(0x91a59a);
      terrain
        .moveTo(-248, 464)
        .lineTo(-248, 473)
        .lineTo(-257, 473)
        .stroke({ color: 0x4c635b, width: 2 });
      terrain.circle(-248, 464, 3).fill(0x566a5d);
      if (
        !addSceneryArtwork(
          scenery,
          sceneryArtwork,
          'sawmill',
          1536.5,
          155.5,
          42,
          16,
        )
      )
        building(1536.5, 155.5, 42, 16, 0x8a8271);
      if (
        !addSceneryArtwork(scenery, sceneryArtwork, 'quarry', 1662, 515, 40, 17)
      )
        building(1662, 515, 40, 17, 0x7a8178);
      for (let i = 0; i < 8; i++) {
        terrain.roundRect(1495 + i * 19, 132, 14, 16, 2).fill(0x9b8968);
        terrain
          .moveTo(1497 + i * 19, 137)
          .lineTo(1507 + i * 19, 137)
          .stroke({ color: 0xc5ac7e, width: 0.7 });
      }
      for (let i = 0; i < 4; i++)
        terrain
          .circle(1745 + i * 9, 490 + random() * 20, 10 + random() * 5)
          .fill(0x969b8d);
      label('F A L K E N R I E D', 455, 172, 18, '#3e553e', true);
      label('RANGIERBAHNHOF', 496, 198, 9);
      label('SÄGEWERK', 1510, 108, 11, '#3d5140', true);
      label('SCHOTTERWERK', 1645, 477, 11, '#3d5140', true);
      label('LOKSCHUPPEN', -343, 420, 10, '#3d5140', true);
      label('Reparatur · Kohle · Wasser', -343, 434, 7);
      label('VERSORGUNGSSTAND', -330, 512, 7);
      label('NACH WESTHAFEN', 60, 305, 9);
      label('NACH LINDENAU →', 1520, 305, 9);
      label('BAHNSTEIG · WASSERKRAN', 545, 354, 6);
      for (const id of ['saw', 'mine']) {
        const edge = network.edges[id];
        for (
          let d = edge.geometry.length - 120;
          d <= edge.geometry.length - 2;
          d += 2
        ) {
          const p = sample(edge.geometry, d);
          if (d === edge.geometry.length - 120) terrain.moveTo(p.x, p.y);
          else terrain.lineTo(p.x, p.y);
        }
        terrain.stroke({ color: 0xd9bf78, width: 8, alpha: 0.6 });
        const p = sample(edge.geometry, edge.geometry.length - 65);
        label('LADEZONE', p.x, p.y + 15, 7, '#6d6747');
      }
      drawTrackwork(network, rails);
      for (const c of network.crossings)
        label(`${c.id} · WERKSKREUZUNG`, c.point.x - 65, c.point.y - 26, 8);
      for (const node of Object.values(network.nodes).filter(
        (n) =>
          !['eastBoundary', 'approach'].includes(n.id) &&
          !network.switches.some((s) => s.nodeId === n.id) &&
          Object.values(network.edges).filter(
            (e) => e.from === n.id || e.to === n.id,
          ).length === 1,
      )) {
        rails.rect(node.point.x - 2, node.point.y - 6, 4, 12).fill(0x6a4c39);
      }
      label('WESTHAFEN ←', -250, 327, 10, '#496343', true);
      label('→ LINDENAU', 2480, 327, 10, '#496343', true);
      for (const box of network.interlockings) {
        const { x, y } = box.point;
        if (
          addSceneryArtwork(
            scenery,
            sceneryArtwork,
            'interlocking',
            x - 6,
            y - 4,
            12,
            8,
          )
        )
          continue;
        const boxGraphic = new Graphics();
        scenery.addChild(boxGraphic);
        boxGraphic
          .rect(x - 13, y - 8, 30, 22)
          .fill({ color: 0x344735, alpha: 0.18 });
        boxGraphic
          .rect(x - 16, y - 12, 32, 23)
          .fill(0xc8bd98)
          .stroke({ color: 0x67735f, width: 1 });
        boxGraphic
          .poly([x - 20, y - 12, x, y - 21, x + 20, y - 12])
          .fill(0x865b43);
        boxGraphic.rect(x - 12, y - 8, 10, 9).fill(0x68878a);
        boxGraphic.rect(x + 2, y - 8, 10, 9).fill(0x68878a);
        boxGraphic.rect(x - 11, y + 3, 4, 8).fill(0x6a705b);
      }
      let scale = 1,
        tx = 0,
        ty = 0;
      const camera = () => {
        world.scale.set(scale);
        world.position.set(tx, ty);
        element.dataset.visibleTreeCount = String(
          updateTreeVisibility(woodland, {
            left: -tx / scale,
            top: -ty / scale,
            right: (element.clientWidth - tx) / scale,
            bottom: (element.clientHeight - ty) / scale,
          }),
        );
        element.dataset.cameraScale = String(scale);
        element.dataset.cameraX = String(tx);
        element.dataset.cameraY = String(ty);
        labels.visible = scale <= 2;
        for (const plate of plateLayer.current?.children ?? []) {
          const box = network.interlockings.find(
            (box) => box.id === (plate as HTMLElement).dataset.interlockingId,
          )!;
          (plate as HTMLElement).style.transform =
            `translate(${box.point.x * scale + tx}px,${(box.point.y + 5) * scale + ty}px) translate(-50%,-50%)`;
        }
        const rawRows = trackNameplates.map((p) => p.y * scale + ty);
        const rows: number[] = [];
        for (const y of rawRows)
          rows.push(Math.max(y, (rows.at(-1) ?? -Infinity) + 17));
        const shift = (rows[rows.length - 1] - rawRows[rawRows.length - 1]) / 2;
        for (const [i, plate] of Array.from(
          trackPlateLayer.current?.children ?? [],
        ).entries())
          (plate as HTMLElement).style.transform =
            `translate(${trackNameplates[i].x * scale + tx}px,${rows[i] - shift}px) translate(-50%,-50%)`;
        const meters =
          [1, 2, 5, 10, 20, 50, 100].filter((m) => m * scale <= 120).at(-1) ??
          1;
        current.current.onScale(meters);
        element.parentElement?.style.setProperty(
          '--scale-distance',
          `${scale * meters}px`,
        );
      };
      const fit = () => {
        // Fit the actual local infrastructure, including extended sidings and
        // the depot. The distant offstage boundary is not part of this view.
        const points = Object.values(network.nodes)
          .filter((node) => node.id !== 'eastBoundary')
          .map((node) => node.point);
        const minX = Math.min(...points.map((p) => p.x)) - 60;
        const maxX = Math.max(...points.map((p) => p.x)) + 60;
        const minY = Math.min(...points.map((p) => p.y)) - 80;
        const maxY = Math.max(...points.map((p) => p.y)) + 80;
        const worldWidth = maxX - minX;
        const worldHeight = maxY - minY;
        scale = Math.min(
          element.clientWidth / worldWidth,
          element.clientHeight / worldHeight,
        );
        tx = (element.clientWidth - worldWidth * scale) / 2 - minX * scale;
        ty = (element.clientHeight - worldHeight * scale) / 2 - minY * scale;
        camera();
      };
      const zoom = (
        factor: number,
        x = element.clientWidth / 2,
        y = element.clientHeight / 2,
      ) => {
        const next = Math.max(0.35, Math.min(32, scale * factor));
        tx = x - ((x - tx) * next) / scale;
        ty = y - ((y - ty) * next) / scale;
        scale = next;
        camera();
      };
      const focus = (point: Point) => {
        scale = 6;
        tx = element.clientWidth / 2 - point.x * scale;
        ty = element.clientHeight / 2 - point.y * scale;
        camera();
      };
      current.current.controls.current = { zoom, fit, focus };
      let width = element.clientWidth,
        height = element.clientHeight;
      scale = Math.min(1.15, width / 1100, height / 550);
      tx = width / 2 - 650 * scale;
      ty = height / 2 - 350 * scale;
      camera();
      const observer = new ResizeObserver(() => {
        if (width !== element.clientWidth || height !== element.clientHeight) {
          width = element.clientWidth;
          height = element.clientHeight;
          // Inspector layout changes must not reset a manually positioned camera.
          camera();
        }
      });
      observer.observe(element);
      let down: { x: number; y: number; tx: number; ty: number } | null = null,
        dragged = false;
      const pointerDown = (e: PointerEvent) => {
        down = { x: e.clientX, y: e.clientY, tx, ty };
        dragged = false;
        app!.canvas.setPointerCapture(e.pointerId);
      };
      const pointerMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - down.x,
          dy = e.clientY - down.y;
        if (Math.hypot(dx, dy) > 4) dragged = true;
        if (dragged) {
          tx = down.tx + dx;
          ty = down.ty + dy;
          camera();
        }
      };
      const pointerUp = (e: PointerEvent) => {
        if (!down) return;
        down = null;
        if (dragged) return;
        const rect = element.getBoundingClientRect(),
          p = {
            x: (e.clientX - rect.left - tx) / scale,
            y: (e.clientY - rect.top - ty) / scale,
          };
        const props = current.current,
          s = props.state;
        const hit = Object.values(s.network.edges)
          .map((edge) => ({ edge, ...nearest(edge.geometry, p) }))
          .sort((a, b) => a.separation - b.separation)[0];
        if (props.mode === 'route' && props.consistId) {
          if (hit && hit.separation < 18 / scale)
            props.onCommand({
              type: 'driveTo',
              consistId: props.consistId,
              edgeId: hit.edge.id,
              distance: hit.distance,
            });
          return;
        }
        const box = s.network.interlockings.find(
          (b) =>
            Math.abs(p.x - b.point.x) < 22 && Math.abs(p.y - b.point.y) < 25,
        );
        if (box) {
          props.onSelect({ kind: 'interlocking', id: box.id });
          return;
        }
        const signal = s.network.signals.find((signal) => {
          const q = signalPoint(s.network, signal);
          return Math.hypot(q.x - p.x, q.y - 3 - p.y) < 5 / scale;
        });
        if (signal) {
          props.onSelect({ kind: 'signal', id: signal.id });
          return;
        }
        const vehicle = coupledArtworkPoses(s, !!vehicleArtwork).find(
          (v) =>
            !v.offstage &&
            (vehicleArtKey(s.vehicles[v.id])
              ? containsVehicleArtwork(s.vehicles[v.id], v, p, 3 / scale)
              : Math.hypot(v.x - p.x, v.y - p.y) < 12 / scale),
        );
        if (vehicle) {
          props.onSelect({ kind: 'vehicle', id: vehicle.id });
          return;
        }
        const crossing = s.network.crossings.find(
          (c) =>
            Math.hypot(c.point.x - p.x, c.point.y - p.y) < 10 / scale ||
            Math.hypot(c.point.x - p.x, c.point.y - 12 - p.y) < 10 / scale,
        );
        if (crossing) {
          props.onSelect({ kind: 'crossing', id: crossing.id });
          return;
        }
        const sw = s.network.switches.find((sw) => {
          const n = s.network.nodes[sw.nodeId];
          return (
            Math.hypot(n.point.x - p.x, n.point.y - 5 - p.y) < 10 / scale ||
            Math.hypot(n.point.x - p.x, n.point.y - p.y) < 5 / scale
          );
        });
        if (sw) {
          props.onSelect({ kind: 'switch', id: sw.id });
          return;
        }
        if (hit && hit.separation < 12 / scale)
          props.onSelect({ kind: 'track', id: hit.edge.id });
        else props.onSelect(null);
      };
      const wheel = (e: WheelEvent) => {
        e.preventDefault();
        const rect = element.getBoundingClientRect();
        zoom(
          Math.exp(-e.deltaY * 0.001),
          e.clientX - rect.left,
          e.clientY - rect.top,
        );
      };
      app.canvas.addEventListener('pointerdown', pointerDown);
      app.canvas.addEventListener('pointermove', pointerMove);
      app.canvas.addEventListener('pointerup', pointerUp);
      app.canvas.addEventListener('pointercancel', () => {
        down = null;
      });
      app.canvas.addEventListener('wheel', wheel, { passive: false });
      app.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      let last: GameState | undefined,
        lastSelection: Selection = null,
        lastDebug = false,
        lastHovered: Selection = null,
        lastOverlays = '',
        lastHoveredRoute: RouteOption | null = null;
      const interpolator = new SnapshotInterpolator();
      app.ticker.add(() => {
        const {
          state: snapshot,
          selection,
          debug,
          hoveredLever,
          hoveredRoute,
          hoveredBlock,
          showRoutes,
          showSignals,
          showTrackNames,
          showSelectionFrames,
          showBlocks,
          showStopMarkers,
        } = current.current;
        // Physics runs in the worker in fixed steps; rendering interpolates
        // between snapshots at display frame rate (presentation only).
        interpolator.push(snapshot);
        const s = interpolator.frame(app!.ticker.deltaMS / 1000) ?? snapshot;
        element.dataset.renderInterpolated = String(s !== snapshot);
        element.dataset.routesHighlighted = String(showRoutes);
        element.dataset.signalsHighlighted = String(showSignals);
        element.dataset.trackNamesVisible = String(showTrackNames);
        element.dataset.selectionFramesVisible = String(showSelectionFrames);
        element.dataset.blocksVisible = String(showBlocks);
        const overlays = `${showRoutes}/${showSignals}/${showTrackNames}/${showSelectionFrames}/${showBlocks}/${hoveredBlock}/${showStopMarkers}`;
        drawSignals(
          s,
          signalLayer,
          null,
          signalDrawing,
          app!.ticker.deltaMS / 1000,
        );
        if (
          last === s &&
          lastSelection === selection &&
          lastDebug === debug &&
          lastHovered === hoveredLever &&
          lastOverlays === overlays &&
          lastHoveredRoute === hoveredRoute
        )
          return;
        last = s;
        lastSelection = selection;
        lastDebug = debug;
        lastHovered = hoveredLever;
        lastOverlays = overlays;
        lastHoveredRoute = hoveredRoute;
        wireHighlights.clear();
        dynamic.removeChildren().forEach((x) => x.destroy({ children: true }));
        const g = new Graphics();
        dynamic.addChild(g);
        const highlight = (
          id: string,
          color: number,
          width: number,
          alpha = 0.7,
        ) => {
          curve(g, s.network.edges[id].geometry, width, color, alpha);
        };
        drawTongues(
          s,
          g,
          showSignals &&
            selection?.kind === 'interlocking' &&
            hoveredLever?.kind === 'switch'
            ? hoveredLever.id
            : null,
        );
        if (showBlocks) drawBlocks(g, s, trackBlocks(s.network), scale);
        element.dataset.stopMarkersVisible = String(showStopMarkers);
        if (showStopMarkers) drawStopMarkers(g, s);
        element.dataset.hoveredBlock = hoveredBlock ?? '';
        if (hoveredBlock && selection?.kind === 'interlocking') {
          const block = trackBlocks(s.network).find(
            (b) => b.id === hoveredBlock,
          );
          if (block) drawBlocks(g, s, [block], scale, true);
        }
        element.dataset.hoveredLever = hoveredLever
          ? `${hoveredLever.kind}:${hoveredLever.id}`
          : '';
        if (hoveredLever && showSignals && selection?.kind === 'interlocking') {
          drawWireRuns(
            wireHighlights,
            runs.filter(
              (r) => r.kind === hoveredLever.kind && r.id === hoveredLever.id,
            ),
            true,
            scale,
          );
          const target =
            hoveredLever.kind === 'signal'
              ? s.network.signals.find((sig) => sig.id === hoveredLever.id)
              : null;
          const turnout =
            hoveredLever.kind === 'switch'
              ? s.network.switches.find((sw) => sw.id === hoveredLever.id)
              : null;
          const point = target
            ? signalPoint(s.network, target)
            : turnout
              ? s.network.nodes[turnout.nodeId].point
              : null;
          if (point) {
            const y =
              point.y - (target?.kind === 'semaphore' ? 4 : target ? 3 : 5);
            const radius = Math.max(6, 13 / scale);
            g.circle(point.x, y, radius)
              .fill({ color: 0xffe6a0, alpha: 0.23 })
              .stroke({ color: 0xffec9e, width: 2 / scale });
            g.circle(point.x, y, radius + 3 / scale).stroke({
              color: 0x5c482a,
              width: 1 / scale,
              alpha: 0.7,
            });
          }
        }
        for (const c of s.network.crossings) {
          const locked = !!crossingLockReason(s, c.id),
            selected = selection?.kind === 'crossing' && selection.id === c.id;
          g.circle(c.point.x, c.point.y - 12, 3.8)
            .fill(0xf4f0dc)
            .stroke({
              color: selected ? 0xd2a443 : locked ? 0xb78a45 : 0x546d58,
              width: 0.7,
            });
          g.moveTo(c.point.x - 1.6, c.point.y - 13.6)
            .lineTo(c.point.x + 1.6, c.point.y - 10.4)
            .moveTo(c.point.x - 1.6, c.point.y - 10.4)
            .lineTo(c.point.x + 1.6, c.point.y - 13.6)
            .stroke({ color: 0x67785d, width: 0.5 });
          if (locked || selected)
            g.circle(c.point.x, c.point.y, 6).stroke({
              color: 0xe9c575,
              width: 0.6,
            });
        }
        if (selection?.kind === 'track')
          highlight(selection.id, 0xe6bc62, 15, 0.45);
        element.dataset.hoveredRoute = hoveredRoute?.id ?? '';
        if (showRoutes && hoveredRoute && selection?.kind === 'interlocking') {
          const signal = s.network.signals.find(
            (sig) => sig.id === hoveredRoute.signalId,
          )!;
          for (let i = 0; i < hoveredRoute.path.length; i++) {
            const leg = hoveredRoute.path[i],
              geometry = s.network.edges[leg.edgeId].geometry;
            const start =
              i === 0
                ? signal.position.distance
                : leg.direction === 1
                  ? 0
                  : geometry.length;
            const end =
              i === hoveredRoute.path.length - 1
                ? hoveredRoute.distance
                : leg.direction === 1
                  ? geometry.length
                  : 0;
            const low = Math.min(start, end),
              high = Math.max(start, end),
              first = sample(geometry, low);
            g.moveTo(first.x, first.y);
            for (let d = low + 2; d < high; d += 2) {
              const p = sample(geometry, d);
              g.lineTo(p.x, p.y);
            }
            const last = sample(geometry, high);
            g.lineTo(last.x, last.y).stroke({
              color: 0xe9c575,
              width: 3 / scale,
              alpha: 0.9,
            });
          }
        }
        let selectionFrameCount = 0;
        if (showSelectionFrames && selection?.kind === 'interlocking') {
          const box = s.network.interlockings.find(
            (b) => b.id === selection.id,
          );
          if (box) {
            selectionFrameCount++;
            g.roundRect(box.point.x - 23, box.point.y - 25, 46, 42, 4).stroke({
              color: 0xffdb7d,
              width: 2,
            });
          }
        }
        if (debug)
          for (const o of occupancy(s)) {
            const edge = s.network.edges[o.edgeId];
            for (let d = o.low; d < o.high; d += 2) {
              const p = sample(edge.geometry, d);
              g.circle(p.x, p.y, 5).fill({ color: 0x52d5bf, alpha: 0.4 });
            }
          }
        for (const sw of s.network.switches) {
          const node = s.network.nodes[sw.nodeId].point,
            p = { x: node.x, y: node.y - 5 };
          const reversed = sw.active === sw.branches[1],
            side = s.network.turnouts.find((t) => t.switchId === sw.id)!.side;
          g.moveTo(p.x, p.y + 1.5)
            .lineTo(p.x, p.y + 3)
            .stroke({ color: 0x5c6e55, width: 0.3 });
          g.roundRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2, 0.2)
            .fill(0x2d4233)
            .stroke({ color: 0x899277, width: 0.15 });
          if (reversed) {
            const dir = side;
            g.moveTo(p.x - 1, p.y - dir * 0.7)
              .lineTo(p.x + 1, p.y + dir * 0.7)
              .moveTo(p.x - 0.15, p.y + dir * 0.7)
              .lineTo(p.x + 1, p.y + dir * 0.7)
              .lineTo(p.x + 1, p.y - dir * 0.3)
              .stroke({ color: 0xf7f0d7, width: 0.35 });
          } else g.rect(p.x - 0.35, p.y - 1, 0.7, 2).fill(0xf7f0d7);
          g.circle(p.x + 1.9, p.y, 0.3).fill(0xf7f0d7);
          if (switchLockReason(s, sw.id))
            g.circle(p.x + 2, p.y + 2, 0.5).fill(0xc29d52);
        }
        const poses = coupledArtworkPoses(s, !!vehicleArtwork);
        for (const link of vehicleCouplingLinks(s, poses)) {
          g.moveTo(link.from.x, link.from.y)
            .lineTo(link.to.x, link.to.y)
            .stroke({ color: 0x303b35, width: 0.14 });
          g.moveTo(link.from.x, link.from.y)
            .lineTo(link.to.x, link.to.y)
            .stroke({ color: 0xa4a79a, width: 0.045 });
        }
        let artworkCount = 0;
        for (const pose of poses) {
          if (pose.offstage) continue;
          const v = s.vehicles[pose.id],
            selected =
              showSelectionFrames &&
              selection?.kind === 'vehicle' &&
              selection.id === v.id;
          if (selected) selectionFrameCount++;
          const artwork = drawVehicleArtwork(v, selected, vehicleArtwork, pose);
          if (artwork) {
            artwork.position.set(pose.x, pose.y);
            const transform = uprightArtworkTransform(pose.angle);
            artwork.rotation = transform.rotation;
            artwork.scale.x = transform.scaleX;
            dynamic.addChild(artwork);
            artworkCount++;
            continue;
          }
          const car = new Graphics();
          car.position.set(pose.x, pose.y);
          car.rotation = pose.angle;
          if (selected)
            car
              .roundRect(-v.length / 2 - 3, -6, v.length + 6, 12, 3)
              .stroke({ color: 0xf6d67c, width: 1.5 });
          car
            .roundRect(-v.length / 2 + 0.5, -3.3, v.length, 7.5, 1)
            .fill({ color: 0x243b2c, alpha: 0.28 });
          car.rect(-v.length / 2 - 1, -1, v.length + 2, 2).fill(0x3c453e);
          car
            .roundRect(-v.length / 2, -3, v.length, 6, 1)
            .fill(
              v.kind === 'locomotive'
                ? 0xb6503d
                : v.model.startsWith('Om')
                  ? 0x845d43
                  : 0x65746a,
            )
            .stroke({ color: 0x3e4c40, width: 0.7 });
          if (v.id === 'g8-01') {
            car.clear();
            if (selected)
              car
                .roundRect(-v.length / 2 - 1, -3, v.length + 2, 6, 1)
                .stroke({ color: 0xf6d67c, width: 0.4 });
            car.rect(-9.1, -0.8, 18.3, 1.6).fill(0x653d2d);
            car.roundRect(-3.2, -1.45, 12.2, 2.9, 0.3).fill(0x304533);
            car.roundRect(-1.5, -0.9, 9.3, 1.8, 0.4).fill(0x3e503a);
            car.rect(-3.2, -1.5, 2.3, 3).fill(0x4b6249);
            car.rect(-2.9, -1.2, 1.5, 2.4).fill(0x82967c);
            car.circle(7.7, 0, 0.52).fill(0x223629);
            car.rect(-9.1, -1.4, 5.3, 2.8).fill(0x354c36);
            car.rect(-8.8, -1.1, 3.8, 2.2).fill(0x252f27);
            car.circle(-4.4, 0, 0.45).fill(0x8e9277);
            for (const x of [-1, 1, 3, 5]) {
              car.rect(x, -1.65, 0.7, 0.25).fill(0x984f35);
              car.rect(x, 1.4, 0.7, 0.25).fill(0x984f35);
            }
          } else if (v.kind === 'locomotive') {
            car.clear();
            if (selected)
              car
                .roundRect(-v.length / 2 - 1.5, -2.9, v.length + 3, 5.8, 1)
                .stroke({ color: 0xf6d67c, width: 0.4 });
            car
              .rect(-v.length / 2 - 0.4, -0.8, v.length + 0.8, 1.6)
              .fill(0x653d2d);
            car
              .roundRect(-v.length / 2, -1.45, v.length, 2.9, 0.3)
              .fill(0x293f2d);
            car.roundRect(-1.3, -0.75, 4.6, 1.5, 0.4).fill(0x394b36);
            car
              .rect(-3.2, -1.5, 2.5, 3)
              .fill(0x344c36)
              .stroke({ color: 0x9ca47d, width: 0.15 });
            car.rect(-2.8, -1.2, 1.5, 2.4).fill(0x788c77);
            car
              .circle(2.4, 0, 0.52)
              .fill(0x24352b)
              .stroke({ color: 0x536148, width: 0.12 });
            car.circle(0.3, 0, 0.38).fill(0x8d8150);
            if (v.id === 't11-01') {
              car.roundRect(-0.9, -1.4, 4.7, 0.45, 0.12).fill(0x3c563c);
              car.roundRect(-0.9, 0.95, 4.7, 0.45, 0.12).fill(0x3c563c);
              car.rect(4.5, -1.55, 0.55, 3.1).fill(0x6f4731);
            }
            for (const x of [-1.6, 0, 1.6]) {
              car.rect(x - 0.35, -1.65, 0.7, 0.25).fill(0x984f35);
              car.rect(x - 0.35, 1.4, 0.7, 0.25).fill(0x984f35);
            }
          } else if (v.kind === 'coach') {
            car.clear();
            if (selected)
              car
                .roundRect(-7, -2.4, 14, 4.8, 0.4)
                .stroke({ color: 0xf6d67c, width: 0.3 });
            car
              .roundRect(-6, -1.5, 12, 3, 0.3)
              .fill(0x304d38)
              .stroke({ color: 0x1e3327, width: 0.2 });
            car.roundRect(-5.7, -1, 11.4, 2, 0.4).fill(0x82877a);
            for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) {
              car.rect(x - 0.55, -1.48, 1.1, 0.38).fill(0xc3cbb1);
              car.rect(x - 0.55, 1.1, 1.1, 0.38).fill(0xc3cbb1);
            }
            for (const x of [-4, 0, 4])
              car.rect(x - 0.3, -1.75, 0.6, 3.5).fill(0x26372c);
          } else if (v.model.startsWith('Om')) {
            car.clear();
            if (selected)
              car
                .roundRect(-v.length / 2 - 1, -2.2, v.length + 2, 4.4, 0.4)
                .stroke({ color: 0xf6d67c, width: 0.3 });
            car
              .roundRect(-v.length / 2, -1.4, v.length, 2.8, 0.2)
              .fill(0x7d5d3d)
              .stroke({ color: 0x463e2b, width: 0.18 });
            car
              .rect(-v.length / 2 + 0.4, -1, v.length - 0.8, 2)
              .fill(
                v.load > 0
                  ? v.cargo === 'Schotter'
                    ? 0x999987
                    : 0xaf9263
                  : 0x4c4933,
              );
            for (let x = -3; x <= 3; x += 1.5)
              car
                .moveTo(x, -1.4)
                .lineTo(x, 1.4)
                .stroke({ color: 0xa48b60, width: 0.12 });
          } else {
            car.clear();
            if (selected)
              car
                .roundRect(-v.length / 2 - 1, -2.2, v.length + 2, 4.4, 0.4)
                .stroke({ color: 0xf6d67c, width: 0.3 });
            car
              .roundRect(-v.length / 2, -1.45, v.length, 2.9, 0.3)
              .fill(0x5e6353)
              .stroke({ color: 0x414c3b, width: 0.2 });
            car
              .moveTo(-v.length / 2 + 0.3, 0)
              .lineTo(v.length / 2 - 0.3, 0)
              .stroke({ color: 0x939580, width: 0.16 });
            for (let x = -3; x <= 3; x += 1.5)
              car
                .moveTo(x, -1.4)
                .lineTo(x, 1.4)
                .stroke({ color: 0x77836a, width: 0.12 });
          }
          dynamic.addChild(car);
        }
        element.dataset.selectionFrameCount = String(selectionFrameCount);
        // Lamps follow the authoritative consist mode and its ordered travel direction.
        const lamps = new Graphics();
        for (const pose of poses) {
          const vehicle = s.vehicles[pose.id];
          if (pose.offstage || vehicle.kind !== 'locomotive') continue;
          const consist = s.consists.find((c) => c.id === pose.consistId);
          if (!consist) continue;
          const mode = consist.movementMode;
          const key = vehicleArtKey(vehicle);
          const offset =
            vehicleArtwork && key
              ? artPlacement(VEHICLE_ART_LAYOUTS[key], vehicle.length)
                  .visualOffsetY
              : 0;
          const rotation = uprightArtworkTransform(pose.angle).rotation;
          const end = vehicle.length / 2 - 0.18;
          const front = end + (pose.frontExtension ?? 0);
          const rear = -end - (pose.rearExtension ?? 0);
          const leading = vehicle.facing === 1 ? front : rear;
          const points =
            mode === 'train'
              ? [
                  { x: leading, y: -0.8 },
                  { x: leading, y: 0.8 },
                ]
              : [
                  { x: rear, y: 0.8 * vehicle.facing },
                  { x: front, y: 0.8 * vehicle.facing },
                ];
          for (const point of points) {
            const x =
              pose.x -
              Math.sin(rotation) * offset +
              Math.cos(pose.angle) * point.x -
              Math.sin(pose.angle) * point.y;
            const y =
              pose.y +
              Math.cos(rotation) * offset +
              Math.sin(pose.angle) * point.x +
              Math.cos(pose.angle) * point.y;
            lamps.circle(x, y, 0.28).fill({ color: 0xffd484, alpha: 0.22 });
            lamps.circle(x, y, 0.12).fill(0xffedb5);
          }
        }
        dynamic.addChild(lamps);
        element.dataset.vehicleSpriteCount = String(artworkCount);
      });
      cleanup = () => {
        observer.disconnect();
        current.current.controls.current = null;
        app?.destroy(true, { children: true });
      };
    })().catch(() => {
      if (!disposed)
        setRenderError(
          'WebGL konnte nicht gestartet werden. Bitte Hardwarebeschleunigung aktivieren oder einen aktuellen Browser verwenden.',
        );
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [layoutKey]);
  return (
    <div
      ref={host}
      className={`world-view ${props.mode === 'route' ? 'routing' : ''}`}
      data-testid="world-map"
      aria-label="Interaktive Eisenbahnkarte: ziehen zum Verschieben, Mausrad zum Zoomen"
    >
      <div className="building-nameplates" ref={plateLayer} aria-hidden="true">
        {props.state.network.interlockings.map((box) => (
          <span key={box.id} data-interlocking-id={box.id}>
            {box.id}
          </span>
        ))}
      </div>
      <div
        className="track-nameplates"
        ref={trackPlateLayer}
        aria-hidden="true"
        style={{ display: props.showTrackNames ? undefined : 'none' }}
      >
        {trackNameplates.map((track) => (
          <span key={track.id}>{track.text}</span>
        ))}
      </div>
      {renderError && (
        <p className="render-error" role="alert">
          {renderError}
        </p>
      )}
    </div>
  );
}
