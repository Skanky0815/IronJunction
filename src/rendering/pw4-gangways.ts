import { gangwayAt, type ExpressGangways } from './express-coach-gangway';
import { PW4 as P, pw4Part, type Pw4Variant } from './pw4-spec';
export function pw4GangwayParts(
  v: Pw4Variant,
  connections: ExpressGangways = {},
) {
  return v === 'gangway'
    ? [-1, 1].map((e) =>
        pw4Part('gangway:' + e, gangwayAt(e, P.end, connections[e])),
      )
    : [];
}
