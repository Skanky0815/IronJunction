export type Suite = 'e2e' | 'logic';
export type Shard = { total: number; files: string[] };
export function testFiles(suite: Suite): string[];
export function durations(): Record<string, number>;
export function distribute(
  files: string[],
  seconds: Record<string, number>,
  count: number,
  fallback: number,
): Shard[];
export function shardFiles(
  suite: Suite,
  index: number,
  count: number,
): string[];
