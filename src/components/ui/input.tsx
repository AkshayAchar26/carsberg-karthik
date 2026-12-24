import * as React from 'react';
import { cn } from '@/src/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-11 w-full rounded-[8px] border border-white/[0.14] bg-[#101318] px-3.5 py-2 text-sm text-[#F2F4F7] placeholder:text-[#6B7280] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#1B897E] focus-visible:ring-1 focus-visible:ring-[#1B897E] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[108px] w-full rounded-[8px] border border-white/[0.14] bg-[#101318] px-3.5 py-2.5 text-sm text-[#F2F4F7] placeholder:text-[#6B7280] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#1B897E] focus-visible:ring-1 focus-visible:ring-[#1B897E] disabled:cursor-not-allowed disabled:opacity-50 resize-y',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Input, Textarea };
