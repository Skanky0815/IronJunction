import { expect, it } from 'vitest';
import { postalStop } from '../../src/test-levels/levels/post-bahnsteig';
import { levels } from '../../src/test-levels/levels/bahnsteigleben';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { platformExchange } from '../../src/rendering/platform-exchange';
import { exchangeParts } from '../../src/rendering/platform-life';
import { PWPOST_DOORS } from '../../src/rendering/pwpost-spec';

it('holt die Post an derselben Bahnsteigkante auch bei gedrehten Wagen', () => {
  const s = postalStop();
  const poses = renderVehiclePoses(s);
  const jobs = platformExchange(s, poses);
  for (const id of ['personenwagen-1', 'personenwagen-2']) {
    const pose = poses.find((p) => p.id === id)!;
    const job = jobs.find((j) => j.id === id)!;
    expect(job.duty).toBe('mail');
    expect(job.sign).toBe(-1);
    expect(job.at.x).toBeCloseTo(
      pose.x + Math.cos(pose.angle) * PWPOST_DOORS[0],
    );
    const load = (time: number) =>
      exchangeParts({ ...job, time }).find((p) => p.id === 'shipment')!
        .position;
    expect(load(6).z).toBeGreaterThan(load(0).z);
    expect(load(6).y).toBeGreaterThan(load(0).y);
  }
});
for (const level of levels())
  it(level.id + ' arbeitet nur bei offenen Türen und stehendem Zug', () => {
    const s = level.build();
    const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    const poses = renderVehiclePoses(s);
    const jobs = () => platformExchange(s, poses);
    expect(jobs().length).toBeGreaterThan(0);
    c.speed = 0.01;
    expect(jobs()).toHaveLength(0);
    c.speed = 0;
    c.doorHold = s.time;
    expect(jobs()).toHaveLength(0);
    delete c.doorHold;
    s.passenger!.phase = 'departing';
    expect(jobs()).toHaveLength(0);
  });
