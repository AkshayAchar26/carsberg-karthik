import React, { useState } from 'react';
import { CarFront } from 'lucide-react';
import { assetUrl } from '@/src/lib/assetUrl';
import { cn } from '@/src/lib/utils';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
  containerClassName?: string;
}

export function SafeImage({
  src,
  alt,
  className,
  containerClassName,
  fallbackTitle,
  style,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resolvedSrc =
    src?.startsWith('/') && !src.startsWith('//') ? assetUrl(src) : src;

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'CARSBERG studio photo'}
        className={cn(
          'flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#191E26] via-[#12151B] to-[#0B0D10] text-[#9BA3B0] p-4 text-center select-none',
          containerClassName,
          className
        )}
      >
        <CarFront className="h-7 w-7 text-[#8CB7AE]/75" aria-hidden="true" />
        <span className="text-xs font-medium text-[#D1D5DB] max-w-[180px] truncate">
          {fallbackTitle || alt || 'CARSBERG Studio'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      style={style}
      className={cn(
        'transition-opacity duration-300',
        loaded ? 'opacity-100' : 'opacity-80',
        className
      )}
      {...rest}
    />
  );
}
