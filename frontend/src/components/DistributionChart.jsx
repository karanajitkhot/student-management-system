import { motion } from 'motion/react';
import { BarChart3 } from 'lucide-react';

const BAR_TOKENS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
];

export default function DistributionChart({ title, subtitle, items = [], total = 0 }) {
  return (
    <div className="card architectural-panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">{title}</h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>
        <BarChart3 size={17} style={{ color: 'var(--accent-bronze)' }} />
      </div>
      <div className="panel-body">
        {items.length === 0 ? (
          <div className="panel-empty">
            No records yet. Add students to inspect live distribution.
          </div>
        ) : (
          <div className="dist-list">
            {items.slice(0, 6).map((item, idx) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.name}>
                  <div className="dist-item-head">
                    <span className="dist-name">{item.name}</span>
                    <span className="dist-count">
                      {item.count} <span className="dist-pct">({pct}%)</span>
                    </span>
                  </div>
                  <div className="dist-track">
                    <motion.div
                      className="dist-fill"
                      style={{ backgroundColor: BAR_TOKENS[idx % BAR_TOKENS.length] }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.max(pct / 100, 0.04) }}
                      transition={{
                        duration: 0.72,
                        delay: idx * 0.065,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
