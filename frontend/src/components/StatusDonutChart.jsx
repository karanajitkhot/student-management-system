import { motion } from 'motion/react';
import { Activity } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

export default function StatusDonutChart({ active = 0, inactive = 0 }) {
  const total = active + inactive;
  const activeRatio = total > 0 ? active / total : 0;
  const activePct = Math.round(activeRatio * 100);

  const size = 156;
  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Enrollment Health</h3>
          <p className="panel-subtitle">Live Active vs Inactive ratio</p>
        </div>
        <Activity size={18} style={{ color: 'var(--text-muted)' }} />
      </div>
      <div className="panel-body donut-layout">
        <div className="donut-ring-wrap" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut-svg">
            <defs>
              <linearGradient id="activeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--ring-track)"
              strokeWidth={strokeWidth}
            />
            {total > 0 && (
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="url(#activeRingGrad)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - activeRatio) }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            )}
          </svg>
          <div className="donut-center">
            <div className="donut-pct">
              <AnimatedCounter value={activePct} suffix="%" />
            </div>
            <div className="donut-sub">Active</div>
          </div>
        </div>

        <div className="donut-legend">
          <div className="donut-legend-row">
            <span className="donut-swatch emerald" />
            <span className="donut-legend-label">Active Students</span>
            <strong className="donut-legend-val">
              <AnimatedCounter value={active} />
            </strong>
          </div>
          <div className="donut-legend-row">
            <span className="donut-swatch amber" />
            <span className="donut-legend-label">Inactive Students</span>
            <strong className="donut-legend-val">
              <AnimatedCounter value={inactive} />
            </strong>
          </div>
          <div className="donut-legend-divider" />
          <div className="donut-legend-row">
            <span className="donut-swatch indigo" />
            <span className="donut-legend-label">Total Enrolled</span>
            <strong className="donut-legend-val">
              <AnimatedCounter value={total} />
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
