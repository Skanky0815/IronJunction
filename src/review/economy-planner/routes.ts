import type { Line, PlanNetwork, Step } from './model';

const MAX_LINES = 8;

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

function neighbours(lines: Line[], station: string) {
  return lines
    .filter((l) => l.a === station || l.b === station)
    .map((line) => ({ line, to: line.a === station ? line.b : line.a }));
}

function extend(route: Route, line: Line, from: string, to: string): Route {
  return {
    steps: [...route.steps, { line: line.id, from, to }],
    meters: route.meters + line.meters,
  };
}

export function routesBetween(net: PlanNetwork, from: string, to: string) {
  const lines = net.lines.filter(
    (l) => l.freight && !l.closed && !l.incomplete,
  );
  const found: Route[] = [];
  const visit = (at: string, seen: string[], route: Route) => {
    if (at === to) return void found.push(route);
    if (route.steps.length >= MAX_LINES) return;
    for (const next of neighbours(lines, at))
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
