export type Version = [number, number, number];
export type Commit = { subject: string; body?: string };
export type ParsedCommit = { type: string; text: string; breaking: boolean };
export function latestVersion(tags: string[]): Version | undefined;
export function nextVersion(
  current: Version | undefined,
  bump: string,
): Version;
export function format(version: Version): string;
export function parseCommit(commit: Commit): ParsedCommit;
export function bumpFor(commits: Commit[]): 'patch' | 'minor' | 'major';
export function releaseNotes(commits: Commit[]): string;
