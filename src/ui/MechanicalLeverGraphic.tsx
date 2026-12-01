import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

type LeverSize = { width: number; height: number };

function useElementSize(svg: RefObject<SVGSVGElement | null>) {
  const [size, setSize] = useState<LeverSize>({ width: 52, height: 130 });
  useLayoutEffect(() => {
    const element = svg.current!;
    const resize = () => {
      const rect = element.getBoundingClientRect();
      const width = Math.max(32, rect.width),
        height = Math.max(64, rect.height);
      setSize((old) =>
        Math.abs(old.width - width) < 0.5 && Math.abs(old.height - height) < 0.5
          ? old
          : { width, height },
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [svg]);
  return size;
}

type ArmProps = { x: number; pivot: number; color: string };

function LeverArm({ x, pivot, color }: ArmProps) {
  const gripTop = 13,
    gripBottom = 31;
  return (
    <>
      <path
        d={`M${x} ${pivot} V${gripBottom}`}
        stroke="#465448"
        strokeWidth="4.5"
      />
      <path
        d={`M${x} ${gripBottom} V${gripTop}`}
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d={`M${x - 2} ${gripTop + 2} V${gripBottom - 2}`}
        stroke="#ffffff"
        strokeOpacity="0.25"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  );
}

function LeverFrame({
  size,
  x,
  pivot,
}: {
  size: LeverSize;
  x: number;
  pivot: number;
}) {
  return (
    <>
      <path
        d={`M7 ${pivot} Q${x} ${pivot - 48} ${size.width - 7} ${pivot}`}
        fill="none"
        stroke="#9b9d88"
        strokeWidth="2.5"
      />
      <path
        d={`M7 ${pivot} H${size.width - 7}`}
        stroke="#777f6a"
        strokeWidth="2"
      />
    </>
  );
}

export function MechanicalLeverGraphic({
  color,
  reversed,
}: {
  color: string;
  reversed: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const size = useElementSize(svg);
  const x = size.width / 2,
    pivot = size.height - 8;
  const angle =
    ((Math.atan((x - 8) / (pivot - 13)) * 180) / Math.PI) * (reversed ? 1 : -1);
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${size.width} ${size.height}`}
      aria-hidden="true"
    >
      <LeverFrame size={size} x={x} pivot={pivot} />
      <g transform={`rotate(${angle} ${x} ${pivot})`}>
        <LeverArm x={x} pivot={pivot} color={color} />
      </g>
      <circle cx={x} cy={pivot} r="5" fill="#596955" />
      <circle cx={x} cy={pivot} r="2" fill="#b9bca6" />
    </svg>
  );
}
