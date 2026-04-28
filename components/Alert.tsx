import { ReactNode } from 'react';
import { cn } from '../lib/utils';

interface AlertProps {
  type: 'success' | 'error' | 'info';
  children: ReactNode;
}

export function Alert({ type, children }: AlertProps) {
  return (
    <div className={cn('alert', `alert-${type}`)}>
      {children}
    </div>
  );
}