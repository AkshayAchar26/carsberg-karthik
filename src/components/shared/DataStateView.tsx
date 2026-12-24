import React from 'react';
import { Empty, Result } from 'antd';
import { RefreshCw } from 'lucide-react';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Button } from '@/src/components/ui/button';
import type { DataStatus } from '@/src/hooks/useMockData';

interface DataStateViewProps {
  status: DataStatus;
  isEmpty?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onResetFilters?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  skeletonCount?: number;
  gridClassName?: string;
  children: React.ReactNode;
}

export function DataStateView({
  status,
  isEmpty = false,
  errorMessage,
  onRetry,
  onResetFilters,
  emptyTitle = 'No matching items found',
  emptyDescription = 'Try adjusting your search query or selecting another category.',
  skeletonCount = 6,
  gridClassName = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
  children,
}: DataStateViewProps) {
  if (status === 'loading') {
    return (
      <div className={gridClassName} aria-busy="true" aria-label="Loading content">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-[12px] bg-[#15181D] border border-white/[0.07] overflow-hidden"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="p-5 space-y-3">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="pt-3 flex items-center justify-between">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-9 w-28" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="rounded-[12px] bg-[#15181D] border border-white/[0.08] py-10 px-6">
        <Result
          status="error"
          title={<span className="text-[#F2F4F7] font-display">Unable to load studio catalog</span>}
          subTitle={
            <span className="text-[#9BA3B0]">
              {errorMessage || 'A temporary issue occurred while fetching data. Please try again.'}
            </span>
          }
          extra={
            onRetry ? (
              <Button onClick={onRetry} variant="default">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try Again
              </Button>
            ) : null
          }
        />
      </div>
    );
  }

  if (status === 'empty' || isEmpty) {
    return (
      <div className="rounded-[12px] bg-[#15181D] border border-white/[0.08] py-14 px-6 flex flex-col items-center justify-center text-center">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div className="space-y-1.5 mt-2">
              <p className="text-base font-semibold text-[#F2F4F7] font-display">{emptyTitle}</p>
              <p className="text-sm text-[#9BA3B0] max-w-md mx-auto">{emptyDescription}</p>
            </div>
          }
        />
        {onResetFilters && (
          <Button onClick={onResetFilters} variant="outline" size="sm" className="mt-5">
            Reset Filters
          </Button>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
