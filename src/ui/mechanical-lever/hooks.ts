import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

export function useLeverScale(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const element = ref.current!;
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      const scale = Math.max(0.01, Math.min(width / 84, height / 350));
      element.style.setProperty('--lever-scale-x', String(scale));
      element.style.setProperty('--lever-scale-y', String(scale));
      element.style.setProperty(
        '--lever-offset-x',
        `${(width - 84 * scale) / 2}px`,
      );
    };
    resize();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}

export function useLeverMotion(reversed: boolean) {
  const previous = useRef(reversed);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (previous.current === reversed) return;
    previous.current = reversed;
    setMoving(true);
    const timer = window.setTimeout(() => setMoving(false), 650);
    return () => window.clearTimeout(timer);
  }, [reversed]);
  return moving;
}
