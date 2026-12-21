import { Container, Graphics, Text, TextStyle } from './scene';
import type { Consist } from '../shared/types';
import type { DisplayPool } from './display-pool';
import { NEIGHBOURS } from '../simulation/neighbours';
import { trainLabel } from '../simulation/train-numbers';
import type { VehiclePose } from './vehicle-layout';
import type { FrameDraw } from './world-view-overlays';
import { liftedGround } from './camera-transform';
import type { CameraView } from './world-view-types';
import { RAIL_LEVEL } from './track-style';
import { vehicleNumber, vehicleNumberLabel } from './vehicle-number-label';

const TRAIN_PLATE_HEIGHT = RAIL_LEVEL + 4.6;
const VEHICLE_PLATE_HEIGHT = RAIL_LEVEL + 2.4;

type Anchor = { x: number; y: number; z: number };
const anchored = new Map<Container, Anchor>();

function orient(plate: Container, view: CameraView, at: Anchor) {
  const p = liftedGround(view, at);
  plate.position.set(p.x, p.y);
  plate.rotation = -(view.rotation ?? 0);
  plate.scale.set(1 / view.scale, 1 / (view.scale * (view.squash ?? 1)));
}

function faceCamera(plate: Container, frame: FrameDraw, at: Anchor) {
  anchored.set(plate, at);
  orient(plate, frame.view ?? { scale: frame.scale, tx: 0, ty: 0 }, at);
}

export function orientNumberPlates(view: CameraView) {
  for (const [plate, at] of anchored)
    if (plate.destroyed) anchored.delete(plate);
    else orient(plate, view, at);
}

const PLATE_FILL = 0xf3ead2;
const PLATE_RIM = 0x2f3a31;
const PLATE_TEXT = '#2f3a31';

function visibleTrains(frame: FrameDraw) {
  return frame.s.consists.filter(
    (c): c is Consist & { train: NonNullable<Consist['train']> } =>
      !!c.train && !c.offstage,
  );
}

function trainPlate(label: string, fontSize = 11) {
  const plate = new Container();
  const text = new Text({
    text: label,
    resolution: 2,
    style: new TextStyle({
      fontFamily: 'Arial, sans-serif',
      fontSize,
      fontWeight: '600',
      fill: PLATE_TEXT,
      align: 'center',
    }),
  });
  text.anchor.set(0.5);
  const width = text.width + 8,
    height = text.height + 2;
  plate.addChild(
    new Graphics()
      .roundRect(-width / 2, -height / 2, width, height, 2)
      .fill(PLATE_FILL)
      .stroke({ color: PLATE_RIM, width: 1 }),
    text,
  );
  return plate;
}

export function drawTrainNumbers(
  frame: FrameDraw,
  poses: VehiclePose[],
  pool: DisplayPool<Container>,
) {
  const labels: string[] = [];
  if (frame.props.showNumbers)
    for (const c of visibleTrains(frame)) {
      const head = poses.find((p) => p.id === c.vehicleIds[0]);
      if (!head) continue;
      const label = trainLabel(c.train);
      const plate = pool.take(c.id, label, () => trainPlate(label));
      faceCamera(plate, frame, {
        ...head,
        z: TRAIN_PLATE_HEIGHT + (head.trackHeight ?? 0),
      });
      plate.pivot.set(0, 14);
      labels.push(label);
    }
  frame.element.dataset.trainNumbers = labels.join(',');
}

function showVehiclePlate(
  frame: FrameDraw,
  pose: VehiclePose,
  pool: DisplayPool<Container>,
  label: string,
) {
  const plate = pool.take(`vehicle:${pose.id}`, label, () =>
    trainPlate(label, 9),
  );
  faceCamera(plate, frame, {
    ...pose,
    z: VEHICLE_PLATE_HEIGHT + (pose.trackHeight ?? 0),
  });
}
function vehicleOrders(frame: FrameDraw) {
  return new Map(
    (frame.props.showNumbers ? frame.s.orders : []).map((o) => [
      o.vehicleId,
      o,
    ]),
  );
}
export function drawVehicleNumbers(
  frame: FrameDraw,
  poses: VehiclePose[],
  pool: DisplayPool<Container>,
) {
  const labels: string[] = [];
  const descriptions: Record<string, string> = {};
  const orders = vehicleOrders(frame);
  if (frame.props.showNumbers)
    for (const pose of poses) {
      const vehicle = frame.s.vehicles[pose.id];
      if (pose.offstage || !vehicle) continue;
      const destination = frame.s.transfers.wagonDestinations[pose.id];
      const station = destination ? NEIGHBOURS[destination]?.name : undefined;
      const label = vehicleNumberLabel(
        frame.s,
        vehicle,
        orders.get(pose.id),
        station,
      );
      showVehiclePlate(frame, pose, pool, label);
      labels.push(vehicleNumber(vehicle.number));
      descriptions[pose.id] = label;
    }
  frame.element.dataset.vehicleNumbers = labels.join(',');
  frame.element.dataset.vehicleLabels = JSON.stringify(descriptions);
}
