import { cn } from '../lib/utils';

interface StatusBadgeProps {
  status: 'idle' | 'recording' | 'stopped' | 'saving' | 'error' | 'success' | 'info';
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, children, size = 'md' }: StatusBadgeProps) {
  return (
    <span className={cn('status-badge', status, size)}>
      {children}
    </span>
  );
}