import React from 'react';

export type BadgeStatus =
  | 'SUCCESS'
  | 'COMPLETED'
  | 'ACTIVE'
  | 'RUNNING'
  | 'QUEUED'
  | 'ERROR'
  | 'FAILED'
  | 'OPTIMAL'
  | 'SYNCED'
  | 'PLATINUM-DENSITY'
  | 'PASS'
  | 'FAIL'
  | 'UNVERIFIED'
  | 'UNRECORDED'
  | 'DEGRADED'
  | 'UNAVAILABLE';

interface StatusBadgeProps {
  status: BadgeStatus | string;
  label?: string;
  className?: string;
}

export const StatusBadge = ({ status, label, className = '' }: StatusBadgeProps) => {
  const norm = String(status || 'UNRECORDED').toUpperCase();

  const getTheme = () => {
    switch (norm) {
      case 'SUCCESS':
      case 'COMPLETED':
      case 'PASS':
      case 'OPTIMAL':
      case 'SYNCED':
      case 'PLATINUM-DENSITY':
        return 'bg-[var(--status-emerald-bg)] text-[var(--status-emerald)] border-[var(--status-emerald)]/20';
      case 'ACTIVE':
      case 'RUNNING':
      case 'QUEUED':
        return 'bg-[var(--status-blue-bg)] text-[var(--status-blue)] border-[var(--status-blue)]/20';
      case 'ERROR':
      case 'FAILED':
      case 'FAIL':
        return 'bg-[var(--status-rose-bg)] text-[var(--status-rose)] border-[var(--status-rose)]/20';
      default:
        return 'bg-[var(--faint)] text-[var(--muted)] border-[var(--border)]';
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-2 px-2 py-0.5 rounded border text-[10px] font-bold tracking-widest uppercase ${getTheme()} ${className}`}
    >
      <div
        className={`w-1 h-1 rounded-full bg-current ${
          norm === 'ACTIVE' || norm === 'RUNNING' ? 'animate-pulse' : ''
        }`}
      />
      {label || norm}
    </div>
  );
};
