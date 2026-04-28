import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/utils'; // Assuming we have a utils file for className merging

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'btn',
        {
          'btn-primary': variant === 'primary',
          'btn-secondary': variant === 'secondary',
          'btn-full': fullWidth,
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}