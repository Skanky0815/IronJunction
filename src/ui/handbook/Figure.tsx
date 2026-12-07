import type { ReactNode, ReactEventHandler } from 'react';

export function Figure({
  caption,
  viewBox,
  label,
  children,
  large = false,
}: {
  large?: boolean;
  caption: string;
  viewBox: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <figure className={large ? 'hb-figure hb-figure-large' : 'hb-figure'}>
      <svg viewBox={viewBox} role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function FigureRow({ children }: { children: ReactNode }) {
  return <div className="hb-figures">{children}</div>;
}

export function Section({
  onToggle,
  id,
  title,
  open = false,
  children,
}: {
  title: string;
  id?: string;
  onToggle?: ReactEventHandler<HTMLDetailsElement>;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      onToggle={onToggle}
      id={id}
      className="hb-section"
      name="handbook-sections"
      open={open}
    >
      <summary>{title}</summary>
      {children}
    </details>
  );
}
