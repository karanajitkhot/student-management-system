import { Users, AlertCircle } from 'lucide-react';

export default function EmptyState({
  title = 'No students found',
  description = 'Get started by adding your first student record to the system.',
  action = null,
  variant = 'empty',
  icon: Icon,
}) {
  const ResolvedIcon = Icon || (variant === 'error' ? AlertCircle : Users);

  return (
    <div className="state-box">
      <div className={`state-icon ${variant === 'error' ? 'error' : ''}`}>
        <ResolvedIcon size={26} />
      </div>
      <div className="state-title">{title}</div>
      <p className="state-description">{description}</p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}

