import * as React from 'react';
import { cn } from '@/src/lib/utils';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-[8px] bg-white/[0.06]', className)}
      {...props}
    />
  );
}

export { Skeleton };
