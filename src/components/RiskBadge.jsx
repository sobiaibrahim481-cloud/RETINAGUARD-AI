import { RISK_LEVELS } from '../data/diseases';

export default function RiskBadge({ riskKey = 'LOW', size = 'md' }) {
  const meta = RISK_LEVELS[riskKey] || RISK_LEVELS.LOW;
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-[11px] gap-1.5'
      : 'px-3 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold tracking-wide ${meta.bgClass} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}
