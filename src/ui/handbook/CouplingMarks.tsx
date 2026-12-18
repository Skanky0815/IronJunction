import { couplerMark } from '../../rendering/coupler-mark';

function Mark({ split }: { split: boolean }) {
  const mark = couplerMark(split ? 'split' : 'couple', false);
  const color = '#' + mark.color.toString(16);
  return (
    <span>
      <svg width="24" height="24" viewBox="-7 -7 14 14" aria-hidden="true">
        <circle
          r={mark.radius}
          fill={'#' + mark.fill.color.toString(16)}
          fillOpacity={mark.fill.alpha}
          stroke={color}
          strokeWidth={mark.width}
        />
        <circle r={mark.dot} fill={color} />
      </svg>
      {split ? 'Hier trennen' : 'Wagen ankuppeln'}
    </span>
  );
}

export function CouplingMarks() {
  return (
    <div className="hb-coupling-marks" role="group" aria-label="Kuppelstellen">
      <Mark split={false} />
      <Mark split />
    </div>
  );
}
