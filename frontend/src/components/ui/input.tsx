import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const Input = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      'h-10 w-full rounded-md border border-edge bg-panel px-3 text-sm text-ink',
      'placeholder:text-muted disabled:opacity-50',
      className,
    )}
    {...props}
  />
);
