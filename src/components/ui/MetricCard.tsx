import type { ReactNode } from 'react';
import './MetricCard.css';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  tone?: 'info' | 'positive' | 'warning' | 'negative';
}

export default function MetricCard({
  title,
  value,
  icon,
  trend,
  tone = 'info',
}: MetricCardProps) {
  return (
    <div className="metric-card glass-panel">
      <div className="metric-header">
        <h3 className="metric-title">{title}</h3>
        <div className={`metric-icon tone-${tone}`}>{icon}</div>
      </div>
      <div className="metric-body">
        <span className="metric-value">{value}</span>
        {trend && <span className={`metric-trend trend-${tone}`}>{trend}</span>}
      </div>
    </div>
  );
}

