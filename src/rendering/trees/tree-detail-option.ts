export const TREE_DETAILS = ['flat', 'near', 'far'] as const;
export type TreeDetail = (typeof TREE_DETAILS)[number];

const KEY = 'ironjunction.trees';
const URL_VALUES: Record<string, TreeDetail> = {
  flach: 'flat',
  nah: 'near',
  '3d': 'near',
  weit: 'far',
};

function override(): TreeDetail | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('baeume');
  return raw ? (URL_VALUES[raw] ?? null) : null;
}

const known = (value: string | null): value is TreeDetail =>
  TREE_DETAILS.includes(value as TreeDetail);

export function treeDetail(): TreeDetail {
  const forced = override();
  if (forced) return forced;
  try {
    const stored = window.localStorage.getItem(KEY);
    return known(stored) ? stored : 'near';
  } catch {
    return 'near';
  }
}

export function setTreeDetail(detail: TreeDetail) {
  try {
    window.localStorage.setItem(KEY, detail);
  } catch {
    return;
  }
}
