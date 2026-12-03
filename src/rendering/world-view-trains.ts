import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { Consist } from '../shared/types';
import type { DisplayPool } from './display-pool';
import { trainLabel } from '../simulation/train-numbers';
import type { ArtworkPose } from './vehicle-art-layout';
import type { FrameDraw } from './world-view-overlays';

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
  poses: ArtworkPose[],
  pool: DisplayPool<Container>,
) {
  const labels: string[] = [];
  if (frame.props.showNumbers)
    for (const c of visibleTrains(frame)) {
      const head = poses.find((p) => p.id === c.vehicleIds[0]);
      if (!head) continue;
      const label = trainLabel(c.train);
      const plate = pool.take(c.id, label, () => trainPlate(label));
      plate.scale.set(1 / frame.scale);
      plate.position.set(head.x, head.y - 14 / frame.scale);
      labels.push(label);
    }
  frame.element.dataset.trainNumbers = labels.join(',');
}

function vehicleNumber(number: string) {
  return number.replace(/^K\.P\.E\.V\.\s*/, '');
}

export function drawVehicleNumbers(
  frame: FrameDraw,
  poses: ArtworkPose[],
  pool: DisplayPool<Container>,
) {
  const labels: string[] = [];
  if (frame.props.showNumbers)
    for (const pose of poses) {
      const vehicle = frame.s.vehicles[pose.id];
      if (pose.offstage || !vehicle) continue;
      const label = vehicleNumber(vehicle.number);
      const plate = pool.take(`vehicle:${pose.id}`, label, () =>
        trainPlate(label, 9),
      );
      plate.scale.set(1 / frame.scale);
      plate.position.set(pose.x, pose.y);
      labels.push(label);
    }
  frame.element.dataset.vehicleNumbers = labels.join(',');
}
