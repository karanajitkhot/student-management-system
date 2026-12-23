import { motion } from 'motion/react';
import { BarChart3 } from 'lucide-react';

const BAR_COLORS = [
  'linear-gradient(90deg, #4f46e5, #7c3aed)',
  'linear-gradient(90deg, #0d9488, #0284c7)',
  'linear-gradient(90deg, #059669, #10b981)',
  'linear-gradient(90deg, #d97706, #f59e0b)',
  'linear-gradient(90deg, #e11d48, #ec4899)',
  'linear-gradient(90deg, #6366f1, #38bdf8)',
];

export default function DistributionChart({ title, subtitle, items = [], total = 0 }) {
  return (
    <div className="card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">{title}</h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>
        <BarChart3 size={18} style={{ color: 'var(--text-muted)' }} />
      </div>
      <div className="panel-body">
        {items.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            No records yet. Add students to see live distribution.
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
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="dist-track">
                    <motion.div
                      className="dist-fill"
                      style={{ background: BAR_COLORS[idx % BAR_COLORS.length] }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, 4)}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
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

