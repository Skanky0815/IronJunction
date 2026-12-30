import type { HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLHeadingElement>;

export function SectionHeading(props: Props) {
  return <h4 {...props} className="detail-section" />;
}

export function SubHeading({ className = '', ...props }: Props) {
  return <h5 {...props} className={`detail-sub ${className}`} />;
}
