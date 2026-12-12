export function LeverMotion({ label }: { label: string }) {
  return (
    <span className="mechanical-lever-plane">
      <span className="mechanical-lever-shaft" data-lever-part="shaft">
        <span className="mechanical-lever-grip" />
        <span className="mechanical-lever-catch" />
        <span className="mechanical-lever-collar" />
        {label && <span className="mechanical-lever-plate">{label}</span>}
      </span>
    </span>
  );
}
