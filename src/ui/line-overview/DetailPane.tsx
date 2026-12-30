import type { ReactNode } from 'react';

export function DetailPane({ children }: { children: ReactNode }) {
  return (
    <section className="line-detail" aria-label="Details" aria-live="polite">
      {children}
    </section>
  );
}
