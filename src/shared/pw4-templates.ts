export const PW4_LENGTH = 18.59;
export const PW4_BOGIE = 5.7;
export const PW4_TEMPLATES = {
  pw4u: {
    mark: 'Pw4ü',
    name: 'Vierachsiger Gepäckwagen mit Faltenbalg',
    since: 1904,
    pattern: 'Pw4ü pr04',
    variant: 'gangway',
  },
  pw4: {
    mark: 'Pw4',
    name: 'Vierachsiger Gepäckwagen ohne Faltenbalg',
    since: 1904,
    pattern: 'Preußische Bauform ohne Übergang',
    variant: 'plain',
  },
} as const;
export type Pw4Key = keyof typeof PW4_TEMPLATES;
