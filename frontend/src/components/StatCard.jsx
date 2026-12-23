import SpotlightCard from './SpotlightCard';
import AnimatedCounter from './AnimatedCounter';

export default function StatCard({ label, value, secondValue, hint, icon: Icon, tone = 'indigo', index = 0 }) {
  return (
    <SpotlightCard className="stat-card" index={index}>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="stat-label">{label}</div>
        <div className="stat-value">
          {secondValue !== undefined ? (
            <>
              <AnimatedCounter value={value} />
              <span style={{ opacity: 0.45, margin: '0 4px', fontSize: '1.5rem' }}>/</span>
              <AnimatedCounter value={secondValue} />
            </>
          ) : (
            <AnimatedCounter value={value} />
          )}
        </div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      <div className={`stat-icon ${tone}`} style={{ position: 'relative', zIndex: 1 }}>
        <Icon size={22} />
      </div>
    </SpotlightCard>
  );
}
