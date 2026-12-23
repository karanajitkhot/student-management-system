import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

export default function StatusDonutChart({ active = 0, inactive = 0 }) {
  const total = active + inactive;
  const activeRatio = total > 0 ? active / total : 0;
  const activePct = Math.round(activeRatio * 100);

  const size = 160;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="card architectural-panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Enrollment Balance</h3>
          <p className="panel-subtitle">Active vs inactive standing</p>
        </div>
        <Compass size={17} style={{ color: 'var(--accent-bronze)' }} />
      </div>
      <div className="panel-body donut-layout">
        <div className="donut-ring-wrap" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut-svg">
            {/* Base track (represents inactive share when total > 0) */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={total > 0 ? 'var(--donut-inactive)' : 'var(--ring-track)'}
              strokeOpacity={total > 0 ? 0.35 : 1}
              strokeWidth={strokeWidth}
            />
            {/* Delicate inner architectural hairline ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius - 13}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
            {total > 0 && (
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--donut-active)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - activeRatio) }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            )}
          </svg>
          <div className="donut-center">
            <div className="donut-pct">
              <AnimatedCounter value={activePct} suffix="%" />
            </div>
            <div className="donut-sub">Active Rate</div>
          </div>
        </div>

        <div className="donut-legend">
          <div className="donut-legend-row">
            <span className="donut-swatch active" />
            <span className="donut-legend-label">Active Standing</span>
            <strong className="donut-legend-val">
              <AnimatedCounter value={active} />
            </strong>
          </div>
          <div className="donut-legend-row">
            <span className="donut-swatch inactive" />
            <span className="donut-legend-label">Inactive Standing</span>
            <strong className="donut-legend-val">
              <AnimatedCounter value={inactive} />
            </strong>
          </div>
          <div className="donut-legend-divider" />
          <div className="donut-legend-row">
            <span className="donut-swatch total" />
            <span className="donut-legend-label">Total Records</span>
            <strong className="donut-legend-val">
              <AnimatedCounter value={total} />
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
