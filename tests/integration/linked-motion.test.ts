import { expect, it } from 'vitest';
import {
  linkedSession,
  stepSession,
  directLink,
} from '../../src/linked/session';
import { handleRequest, lineOffice } from '../../src/linked/line-office';
import { selectPair } from '../../src/levels/network/linked-pair';
import { stationOf } from '../helpers/linked';
import { lineTrainOf } from '../../src/simulation/virtual-line';
import { brakingDistance } from '../../src/simulation/motion';

it.each([false, true])(
  'übernimmt die Fahrt nur bei frischer Meldung, verzögert %s',
  (delayed) => {
    let held = 0;
    const session = linkedSession(
      {
        ...directLink,
        requests: (_, rs) =>
          rs.filter((r) => r.type !== 'passage' || !delayed || held++ >= 200),
      },
      selectPair('falkenried', 'westhafen'),
    );
    const a = stationOf(session, 'falkenried').state;
    const b = stationOf(session, 'westhafen').state;
    a.interlockingMode = b.interlockingMode = 'automatic';
    const id = a.passenger!.consistId;
    let exitSpeed = 0;
    for (let i = 0; i < 60000; i++) {
      stepSession(session);
      if (!exitSpeed) {
        const t = lineTrainOf(a, id);
        if (t?.direction === 'outbound') exitSpeed = t.speed;
      }
      const p = session.office.passages[0];
      if (!p) continue;
      const c = b.consists.find(
        (c) => c.train?.number === p.train.number && !c.offstage,
      );
      if (!c) continue;
      expect(exitSpeed).toBeGreaterThan(1);
      expect(p.speed).toBeGreaterThan(1);
      expect(c.target).not.toBeNull();
      expect(brakingDistance(c.speed)).toBeLessThan(c.target! - c.head);
      if (delayed) expect(c.speed).toBe(0);
      else {
        expect(c.speed).toBeGreaterThan(1);
        expect(c.speed).toBeLessThanOrEqual(p.speed!);
      }
      for (const speed of [-1, Infinity, NaN, 100])
        expect(handleRequest(lineOffice(), { ...p, speed }).ok).toBe(false);
      expect(handleRequest(session.office, { ...p, speed: 0 }).ok).toBe(false);
      return;
    }
    throw Error('Keine Einfahrt');
  },
  60000,
);
