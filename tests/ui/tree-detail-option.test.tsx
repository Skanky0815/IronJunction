import { afterEach, describe, expect, it } from 'vitest';
import {
  setTreeDetail,
  treeDetail,
} from '../../src/rendering/trees/tree-detail-option';

afterEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('Option Bäume', () => {
  it('defaults to 3D near, remembers the choice and follows the URL', () => {
    expect(treeDetail()).toBe('near');
    setTreeDetail('far');
    expect(treeDetail()).toBe('far');
    window.history.replaceState(null, '', '/?baeume=flach');
    expect(treeDetail()).toBe('flat');
  });
});
