import { ArrowRight } from 'lucide-react';

export const REPOSITORY = 'https://github.com/Skanky0815/IronJunction';

export function PlayLink({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className={`landing-play${compact ? ' compact' : ''}`}
      href="./spiel.html"
    >
      {compact ? 'Spielen' : 'Jetzt spielen'}
      <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}
