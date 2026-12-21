import { bayBaggage } from '../shared/bay-baggage';
import { coachLayoutX } from './express-coach-layout';
import { EXPRESS } from './express-coach-spec';
import { gangwayAt, type ExpressGangways } from './express-coach-gangway';
import { PW4 as P, pw4Part, type Pw4Variant } from './pw4-spec';
export function pw4GangwayParts(
  v: Pw4Variant,
  connections: ExpressGangways = {},
) {
  return v !== 'plain'
    ? [-1, 1].map((e) =>
        pw4Part(
          'gangway:' + e,
          gangwayAt(
            e,
            v === 'bay06'
              ? coachLayoutX(bayBaggage.length, EXPRESS.bodyEnd)
              : P.end,
            connections[e],
          ),
        ),
      )
    : [];
}
