import { ReactNode } from 'react';

interface RecorderCardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function RecorderCard({ title, children, className }: RecorderCardProps) {
  return (
    <div className={`card ${className || ''}`}>
      {title && <h2 className="text-xl font-semibold text-text-primary mb-4">{title}</h2>}
      {children}
    </div>
  );
}