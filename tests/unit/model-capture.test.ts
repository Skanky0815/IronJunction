import { describe, expect, it } from 'vitest';
import {
  beginModelCapture,
  capturesModels,
  stopModelCapture,
} from '../../src/rendering/three/model-engine';

describe('model capture follows the newest map', () => {
  it('stops for a direct map built while the Three map is still shown', () => {
    const endThree = beginModelCapture([]);
    stopModelCapture();
    expect(capturesModels()).toBe(false);
    endThree();
    expect(capturesModels()).toBe(false);
  });

  it('keeps a new Three map capturing when the old one is released', () => {
    const endOld = beginModelCapture([]);
    const endNew = beginModelCapture([]);
    endOld();
    expect(capturesModels()).toBe(true);
    endNew();
    expect(capturesModels()).toBe(false);
  });
});
