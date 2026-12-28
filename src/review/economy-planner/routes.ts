import type { Line, PlanNetwork, Step } from './model';

const MAX_LINES = 40;

type Route = { steps: Step[]; meters: number };

function key(route: Route) {
  return route.steps.map((s) => s.line).join('|');
}

function compare(a: Route, b: Route) {
  return (
    a.meters - b.meters ||
    a.steps.length - b.steps.length ||
    (key(a) < key(b) ? -1 : 1)
  );
}

function neighbours(lines: Line[]) {
  const near = new Map<string, { line: Line; to: string }[]>();
  const add = (at: string, line: Line, to: string) =>
    near.set(at, [...(near.get(at) ?? []), { line, to }]);
  for (const line of lines) {
    add(line.a, line, line.b);
    add(line.b, line, line.a);
  }
  return near;
}

function openLines({ lines }: PlanNetwork, ends: string[]) {
  let open = lines.filter((l) => l.freight && !l.closed && !l.incomplete);
  for (;;) {
    const count = new Map(ends.map((id) => [id, 2]));
    for (const { a, b } of open)
      for (const id of [a, b]) count.set(id, (count.get(id) ?? 0) + 1);
    const kept = open.filter((l) => count.get(l.a)! > 1 && count.get(l.b)! > 1);
    if (kept.length === open.length) return open;
    open = kept;
  }
}

function extend(route: Route, line: Line, from: string, to: string): Route {
  return {
    steps: [...route.steps, { line: line.id, from, to }],
    meters: route.meters + line.meters,
  };
}

export function routesBetween(net: PlanNetwork, from: string, to: string) {
  const near = neighbours(openLines(net, [from, to]));
  const found: Route[] = [];
  const visit = (at: string, seen: string[], route: Route) => {
    if (at === to) return void found.push(route);
    if (route.steps.length >= MAX_LINES) return;
    for (const next of near.get(at) ?? [])
      if (!seen.includes(next.to))
        visit(
          next.to,
          [...seen, next.to],
          extend(route, next.line, at, next.to),
        );
  };
  visit(from, [from], { steps: [], meters: 0 });
  return found.sort(compare).map((r) => r.steps);
}

export function sameRoute(steps: Step[], route: string[]) {
  return (
    steps.length === route.length && steps.every((s, i) => s.line === route[i])
  );
}
