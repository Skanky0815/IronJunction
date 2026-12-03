/// <reference types="vite/client" />
import status from '../../../docs/STATUS.md?raw';
import { inlineParts, parseMarkdown } from './markdown';
import type { MarkdownBlock } from './markdown';

const BLOCKS = parseMarkdown(status);

function Inline({ text }: { text: string }) {
  return inlineParts(text).map((part, i) =>
    part.bold ? <b key={i}>{part.text}</b> : <span key={i}>{part.text}</span>,
  );
}

function Block({ block }: { block: MarkdownBlock }) {
  if (block.kind === 'title') return null;
  if (block.kind === 'heading')
    return (
      <h3>
        <Inline text={block.text} />
      </h3>
    );
  if (block.kind === 'paragraph')
    return (
      <p>
        <Inline text={block.text} />
      </p>
    );
  return (
    <ul>
      {block.items.map((item, i) => (
        <li key={i}>
          <Inline text={item} />
        </li>
      ))}
    </ul>
  );
}

export function StatusChapter() {
  return (
    <div data-testid="handbook-status">
      {BLOCKS.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}
