export function TableSkeleton({ rows = 6 }) {
  return (
    <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1.2fr 0.8fr 0.8fr',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 12 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="skeleton" style={{ height: 13, width: '65%' }} />
              <div className="skeleton" style={{ height: 10, width: '85%' }} />
            </div>
          </div>
          <div className="skeleton" style={{ height: 22, width: 84 }} />
          <div className="skeleton" style={{ height: 14, width: '75%' }} />
          <div className="skeleton" style={{ height: 22, width: 68, borderRadius: 99 }} />
          <div className="skeleton" style={{ height: 14, width: '60%' }} />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div>
      <div className="skeleton" style={{ height: 124, borderRadius: 24, marginBottom: 24 }} />
      <div className="stats-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 118, borderRadius: 18 }} />
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="skeleton" style={{ height: 260, borderRadius: 18 }} />
        <div className="skeleton" style={{ height: 260, borderRadius: 18 }} />
      </div>
      <div className="skeleton" style={{ height: 280, borderRadius: 18 }} />
    </div>
  );
}

