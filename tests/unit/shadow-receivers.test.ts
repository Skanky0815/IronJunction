import { river } from '../../src/levels/falkenried/landscape';
import { fitShadow } from '../../src/rendering/three/shadow-fit';
import { Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { NotEqualStencilFunc, ReplaceStencilOp, Vector3 } from 'three';
import {
  beginModelCapture,
  stopModelCapture,
} from '../../src/rendering/three/model-engine';
import type { ShadowReceiver } from '../../src/rendering/three/model-engine';
import {
  createReceivers,
  receiverMaterial,
  reliefBlocks,
  ribbonSphere,
} from '../../src/rendering/three/three-receivers';
import { riverSamples } from '../../src/rendering/terrain/river-layout';
import { riverBankGeometry } from '../../src/rendering/terrain/river-mesh';

function capturedRiver() {
  const receivers: ShadowReceiver[] = [],
    end = beginModelCapture(receivers);
  riverBankGeometry(riverSamples(river).slice(0, 400), river);
  end();
  stopModelCapture();
  return receivers;
}

describe('ground shadow receivers', () => {
  it('shade every pixel once, however many receivers overlap', () => {
    const material = receiverMaterial();
    expect(material.stencilWrite).toBe(true);
    expect(material.stencilFunc).toBe(NotEqualStencilFunc);
    expect(material.stencilZPass).toBe(ReplaceStencilOp);
    expect(material.stencilRef).toBe(1);
    expect(material.depthWrite).toBe(false);
  });

  it('draw the flat ground plane after every fitted surface', () => {
    const receivers = createReceivers(),
      plane = receivers.meshes[0],
      grid = (left: number): ShadowReceiver => ({
        columns: 2,
        rows: 2,
        position: new Float32Array(
          [0, 0, 1, 0, 0, 1, 1, 1].flatMap((v, i) =>
            i % 2 ? [v, 0] : [left + v],
          ),
        ),
      });
    receivers.pending.push(grid(0), grid(0.5));
    receivers.adopt();
    receivers.pending.push(grid(4));
    receivers.adopt();
    expect(receivers.meshes.length).toBe(4);
    expect(receivers.meshes.at(-1)).toBe(plane);
    expect(new Set(receivers.meshes.map((mesh) => mesh.material)).size).toBe(1);
  });

  it('takes the river bank, which hides the ground plane', () => {
    const [bank, ...rest] = capturedRiver();
    expect(rest).toEqual([]);
    expect(bank.curved).toBe(true);
    expect(bank.rows).toBe(400);
    expect(bank.position.length).toBe(bank.rows * bank.columns * 3);
  });

  it('bounds each block of a winding ribbon by its own points', () => {
    const [bank] = capturedRiver(),
      point = new Vector3();
    for (const block of reliefBlocks(bank.columns, bank.rows)) {
      const sphere = ribbonSphere(bank.position, bank.columns, block);
      for (let j = block.top; j <= block.bottom; j++)
        for (let i = block.left; i <= block.right; i++) {
          point.fromArray(bank.position, (j * bank.columns + i) * 3);
          expect(sphere.distanceToPoint(point)).toBeLessThanOrEqual(1e-3);
        }
    }
  });
});

it('selects receivers within the sun projection and keeps distant meshes available for lamps', () => {
  const receivers = createReceivers(),
    sun = new Object3D();
  const grid = (x: number) => ({
    columns: 2,
    rows: 2,
    position: new Float32Array([x, 0, 0, x + 1, 0, 0, x, 1, 0, x + 1, 1, 0]),
  });
  const fit = (x: number) => fitShadow([{ x, y: 0, z: 0 }], [1, 1, 1]);
  receivers.pending.push(grid(0), grid(500));
  receivers.cover(sun, fit(0), 'near');
  const [near, far, plane] = receivers.meshes;
  expect(receivers.selected).toEqual([sun, near, plane]);
  receivers.cover(sun, fit(500), 'far');
  expect(receivers.selected).toEqual([sun, far, plane]);
  receivers.pending.push(grid(501));
  receivers.cover(sun, fit(500), 'far');
  expect(receivers.selected).toHaveLength(4);
  receivers.dispose();
});
