import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { useAppUi } from '../../src/ui/app/useAppUi';

it('unterscheidet örtliche Betriebe und virtuelle Gegenstellen mit derselben Kennung', () => {
  const local = startStation('falkenried');
  const remote = startStation('kleinwalde');
  const data = levelData('kleinwalde');
  const partners = data.partners;
  try {
    data.partners = [{ ...partners![0], id: 'saw' }];
    const { result, rerender } = renderHook((s) => useAppUi(s), {
      initialProps: local,
    });
    act(() => result.current.panels.setIndustryDialog('saw'));
    expect(result.current.panels.industryDialog).toBe('saw');
    rerender(remote);
    act(() => result.current.panels.setIndustryDialog('saw'));
    expect(result.current.panels.industryDialog).toBeNull();
    expect(result.current.panels.linePick).toEqual({
      kind: 'station',
      id: 'saw',
    });
  } finally {
    data.partners = partners;
  }
});
