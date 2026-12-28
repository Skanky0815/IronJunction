import { brakedPlatformLevels } from '../braked-platform';
export function levels() {
  return brakedPlatformLevels('bay243').map((l) =>
    l.id === 'bay243'
      ? l
      : {
          ...l,
          title: {
            ...l.title,
            kind: l.id.endsWith('tritt')
              ? 'Rangierer am Kanzelende'
              : 'Rangierer am Gepäckende',
          },
        },
  );
}
