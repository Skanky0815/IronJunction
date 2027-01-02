import { regionalExpress } from '../shared/bad-express';
import { releasedPlatforms } from '../shared/bay-local-spec';
export const wagonStarts: Partial<Record<string, number>> = {
  saxRm12: 47072,
  saxRm18: 56298,
  ...Object.fromEntries(
    Object.entries({ ...releasedPlatforms, ...regionalExpress }).map(
      ([id, c]) => [id, Number(c.number)],
    ),
  ),
  bb18: 218,
  saxAB97: 101,
  saxBC97: 1101,
  saxBC: 1201,
  saxAB: 201,
  saxC13: 3501,
  saxC95: 1785,
  saxBC01: 1189,
};
