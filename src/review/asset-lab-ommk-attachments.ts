import { FRONT_STEP } from '../rendering/goods-wagon-steps';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { point, transform } from '../rendering/modular/assembly';
import { ommkAnchors } from '../rendering/ommk-anchors';
import { ommkSpec, type OmmkVariant } from '../rendering/ommk-spec';
import { mountedShunter } from '../rendering/personnel-mounts';
import { tailSignalPart, placeTailParts } from '../rendering/tail-signal-model';
const previews = new WeakMap<Container, Container>();
export function showOmmkAttachments(
  root: Container,
  v: OmmkVariant,
  angle: number,
  side: boolean,
  visible: boolean,
) {
  let preview = previews.get(root);
  if (!preview && visible) {
    const parts = ([-1, 1] as const)
      .flatMap((end) => attachmentParts(v, end))
      .map((p) => ({
        ...p,
        position: transform(p.position, point(), angle),
        angle: p.angle + angle,
      }));
    const draw = () => coachLayer(parts, {}, side);
    preview = side ? draw() : gpuScope(draw);
    root.addChild(preview);
    previews.set(root, preview);
  }
  if (preview) preview.visible = visible;
}
function attachmentParts(v: OmmkVariant, end: 1 | -1) {
  const anchors = ommkAnchors(v),
    name = end > 0 ? 'front' : 'rear',
    center = ommkSpec(v).center;
  const at = (key: string) => {
    const p = anchors[key];
    return point(p.x - center, p.y, p.z);
  };
  const tails = [
    ...[-1, 1].map((s) =>
      tailSignalPart('upper', at(`tail:upper:${name}:${s}`)),
    ),
    tailSignalPart('disc', at(`tail:round:${name}`)),
  ].map((p, i) => ({
    ...p,
    id: `ommk-tail:${end}:${i}`,
    yaw: end < 0 ? Math.PI : 0,
  }));
  return [
    ...placeTailParts(tails, 0),
    ...mountedShunter(
      at(`shunter:${name}:right`),
      end,
      at(`shunter:${name}:right`).z === FRONT_STEP.top ? 'front' : 'access',
    ),
  ];
}
