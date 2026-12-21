import { virtualYard, type YardTrack } from '../levels/network/virtual-yards';
export type { YardTrack };
export function neighbourYard(neighbourId: string): readonly YardTrack[] {
  return virtualYard(neighbourId)?.tracks ?? [];
}
