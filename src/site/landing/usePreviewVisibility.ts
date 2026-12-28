import { useEffect, useRef, useState } from 'react';

export function usePreviewVisibility() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: '200px' },
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  return { host, visible };
}
