import SpotlightCard from './SpotlightCard';
import AnimatedCounter from './AnimatedCounter';

export default function StatCard({
  label,
  value,
  secondValue,
  hint,
  icon: Icon,
  tone = 'forest',
  index = 0,
}) {
  return (
    <SpotlightCard className={`stat-card tone-${tone}`} index={index}>
      <div className="stat-card-body">
        <div className="stat-label">{label}</div>
        <div className="stat-value">
          {secondValue !== undefined ? (
            <>
              <AnimatedCounter value={value} />
              <span className="stat-slash">/</span>
              <AnimatedCounter value={secondValue} />
            </>
          ) : (
            <AnimatedCounter value={value} />
          )}
        </div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      <div className={`stat-icon ${tone}`}>
        <Icon size={20} strokeWidth={1.75} />
      </div>
    </SpotlightCard>
  );
}
