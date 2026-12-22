export function failures<T>(
  items: readonly T[],
  name: (item: T) => string,
  check: (item: T) => void,
): string[] {
  return items.flatMap((item) => {
    try {
      check(item);
      return [];
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return [`${name(item)}: ${message}`];
    }
  });
}
