import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-[8px] text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B897E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D10] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[#1B897E] text-white hover:bg-[#157168] shadow-[0_6px_20px_rgba(27,137,126,0.28)] clearcoat-sheen',
        secondary:
          'bg-[#18201E] text-[#F2F4F7] border border-[#C9E5D9]/[0.14] hover:bg-[#202B28] hover:border-[#8CB7AE]/40',
        outline:
          'border border-[#C9E5D9]/[0.18] bg-transparent text-[#F2F4F7] hover:bg-[#1B897E]/12 hover:border-[#1B897E]/50',
        ghost:
          'bg-transparent text-[#D1D5DB] hover:bg-white/[0.07] hover:text-white',
        danger:
          'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
        gold:
          'bg-[#EDB635] text-[#0B0D10] hover:bg-[#F3C450] clearcoat-sheen font-bold',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-sm',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
