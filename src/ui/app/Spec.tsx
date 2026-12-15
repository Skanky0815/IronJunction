import type { ReactNode } from 'react';

export function Spec({
  label,
  testId,
  guideArea,
  children,
}: {
  label: string;
  testId?: string;
  guideArea?: string;
  children: ReactNode;
}) {
  return (
    <div data-guide-area={guideArea}>
      <dt>{label}</dt>
      <dd data-testid={testId}>{children}</dd>
    </div>
  );
}
