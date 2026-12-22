import { activeProfile } from '../../src/shared/cab-profile';
import type { CabLook } from '../../src/rendering/world-view-types';
import { expect, it, vi } from 'vitest';
import { act, screen, fireEvent, within } from '@testing-library/react';
import { useState } from 'react';
import { Shell, renderWithGame } from './harness';
import { CabPanel } from '../../src/ui/app/CabPanel';
import type { AppCtx } from '../../src/ui/app/derive';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
function View({ ctx }: { ctx: AppCtx }) {
  const [look, setLook] = useState<CabLook | null>(null);
  const c = ctx.state.consists.find((c) => c.cab);
  const profile = c?.cab && activeProfile(ctx.state, c.cab);
  return (
    <>
      <Shell ctx={ctx} />
      {c && profile && (
        <CabPanel
          profile={profile}
          ctx={ctx}
          c={c}
          look={look}
          setLook={setLook}
        />
      )}
    </>
  );
}
it('keeps the same controls when looking around and cuts power on blur', () => {
  const { commands, latest, send } = renderWithGame(
    (ctx) => <View ctx={ctx} />,
    testgleisState(),
  );
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  click('Lok übernehmen');
  click('+75');
  send({
    type: 'cab',
    locomotiveId: 'lok-01',
    action: { kind: 'route', edgeId: 'zufahrt', distance: 90 },
  });
  fireEvent.click(
    within(screen.getByRole('group', { name: 'Zugbremse' })).getByText('Lösen'),
  );
  click('⅓');
  const count = commands.length;
  click('Führerstand');
  click('Links');
  click('Rechts');
  click('Außenansicht');
  expect(commands).toHaveLength(count);
  expect(latest.state.consists[0].cab?.throttle).toBe(33);
  fireEvent.blur(window);
  expect(latest.state.consists[0].cab).toMatchObject({
    throttle: 0,
    brake: 100,
  });
});

it('steps the reverser, regulator and independent brakes from the German keyboard', () => {
  const state = testgleisState();
  state.paused = false;
  const { latest, send, run } = renderWithGame(
    (ctx) => <View ctx={ctx} />,
    state,
  );
  const cab = () => latest.state.consists[0].cab!;
  const press = (key: string) => {
    fireEvent.keyDown(window, { key });
    fireEvent.keyUp(window, { key });
  };
  send({ type: 'cab', locomotiveId: 'lok-01', action: { kind: 'take' } });
  press('c');
  expect(cab().drainsOpen).toBe(true);
  press('C');
  expect(cab().drainsOpen).toBe(false);
  press('s');
  expect(cab().direction).toBe(-1);
  press('w');
  expect(cab().direction).toBe(0);
  press('W');
  expect(cab().direction).toBe(1);
  send({
    type: 'cab',
    locomotiveId: 'lok-01',
    action: { kind: 'route', edgeId: 'zufahrt', distance: 90 },
  });
  press('Ö');
  press('ö');
  expect(cab().brake).toBe(98);
  fireEvent.change(screen.getByRole('slider', { name: 'Zugbremse' }), {
    target: { value: '0' },
  });
  press('a');
  press('A');
  press('d');
  expect(cab()).toMatchObject({ brake: 0, locoBrake: 0, throttle: 1 });
  press('+');
  press('+');
  press('ü');
  expect(cab()).toMatchObject({ brake: 0, locoBrake: 1, throttle: 1 });
  const slider = screen.getByRole('slider', { name: 'Lokbremse' });
  fireEvent.change(slider, { target: { value: '37' } });
  expect(cab().locoBrake).toBe(37);
  const gauge = (name: string) =>
    screen.getByRole('meter', { name }).getAttribute('aria-valuenow');
  expect(gauge('Leitung')).toBe('3.5');
  expect(gauge('Bremszyl.')).toBe('3.8');
  press('a');
  expect(cab().throttle).toBe(2);
  run(4);
  expect(gauge('Leitung')).toBe('5');
  expect(
    screen
      .getByRole('meter', { name: 'Bremszyl.' })
      .getAttribute('aria-valuenow'),
  ).toBe('1.4');
  fireEvent.change(slider, { target: { value: '1' } });
  press('ä');
  press('Ü');
  expect(cab()).toMatchObject({ brake: 1, locoBrake: 0 });
  fireEvent.keyDown(window, { key: 'ö', ctrlKey: true });
  expect(cab().brake).toBe(1);
});

it('keeps lever positions on keyup and cancels held keys on blur', () => {
  vi.useFakeTimers();
  try {
    const { latest, send } = renderWithGame(
      (ctx) => <View ctx={ctx} />,
      testgleisState(),
    );
    send({ type: 'cab', locomotiveId: 'lok-01', action: { kind: 'take' } });
    fireEvent.keyDown(window, { key: 'w' });
    act(() => {
      vi.advanceTimersByTime(250);
    });
    fireEvent.keyUp(window, { key: 'w' });
    const cab = () => latest.state.consists[0].cab!;
    expect(cab().direction).toBe(11);
    fireEvent.keyDown(window, { key: 'ö' });
    act(() => {
      vi.advanceTimersByTime(250);
    });
    fireEvent.keyUp(window, { key: 'ö' });
    expect(cab().brake).toBe(89);
    send({
      type: 'cab',
      locomotiveId: 'lok-01',
      action: { kind: 'brake', value: 0 },
    });
    fireEvent.keyDown(window, { key: 'a' });
    act(() => {
      vi.advanceTimersByTime(125);
    });
    expect(cab().throttle).toBe(6);
    expect(cab().direction).toBe(11);
    fireEvent.blur(window);
    act(() => {
      vi.advanceTimersByTime(125);
    });
    expect(cab().throttle).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});

it('opens and closes cab radio in place and sends the selected wagon by number', () => {
  const { commands, latest } = renderWithGame(
    (ctx) => <View ctx={ctx} />,
    testgleisState(),
  );
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  const key = (value: string) => fireEvent.keyDown(window, { key: value });
  click('Lok übernehmen');
  key('f');
  const menu = () =>
    screen.queryByRole('region', { name: 'Funk an Stellwerk' });
  expect(menu()).toBeTruthy();
  key('Escape');
  expect(menu()).toBeNull();
  click('Führerstand');
  click('Funk · F');
  expect(
    within(menu()!).getByRole('button', { name: /An den Wagen/ }),
  ).toBeTruthy();
  key('1');
  expect(commands.at(-1)).toMatchObject({
    type: 'cab',
    action: { kind: 'request', id: 'wagon/wagen' },
  });
  expect(menu()).toBeNull();
  expect(latest.state.consists[0].speed).toBe(0);
  expect(screen.getByRole('button', { name: 'Außenansicht' })).toBeTruthy();
});
