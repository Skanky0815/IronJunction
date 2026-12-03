import { expect, it } from 'vitest';
/// <reference types="vite/client" />
import source from '../../docs/STATUS.md?raw';
import { inlineParts, parseMarkdown } from '../../src/ui/handbook/markdown';

it('liest Titel, Überschriften, Absätze und Listen', () => {
  expect(
    parseMarkdown('# Titel\n\nText eins.\n\n## Teil\n\n- a\n- **b** c\n\nEnde'),
  ).toEqual([
    { kind: 'title', text: 'Titel' },
    { kind: 'paragraph', text: 'Text eins.' },
    { kind: 'heading', text: 'Teil' },
    { kind: 'list', items: ['a', '**b** c'] },
    { kind: 'paragraph', text: 'Ende' },
  ]);
  expect(inlineParts('**b** c')).toEqual([
    { text: 'b', bold: true },
    { text: ' c', bold: false },
  ]);
});

it('hält die Statusseite im Umfang, den das Handbuch darstellen kann', () => {
  for (const line of source.split('\n').filter(Boolean))
    expect(line).toMatch(/^(# |## |- |[^#\-|>`*\s])/);
  expect(source).not.toMatch(/`|\]\(|^\d+\. /m);
  expect(
    parseMarkdown(source).filter((b) => b.kind === 'heading').length,
  ).toBeGreaterThan(3);
});
