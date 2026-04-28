import { ReactNode } from 'react';

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="card w-full max-w-md mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">{title}</h1>
        {subtitle && (
          <p className="text-sm text-text-secondary">{subtitle}</p>
        )}
      </div>
      {children}
      {footer && (
        <div className="mt-6 pt-4 border-t border-border">
          {footer}
        </div>
      )}
    </div>
  );
}