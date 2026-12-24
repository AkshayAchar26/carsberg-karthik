import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import type { ServiceItem, VehicleSize } from '@/src/types/carsberg';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { AnimatedPrice, STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';
import { formatINR } from '@/src/lib/format';
import { useQuoteModal } from '@/src/context/QuoteModalContext';
import { cn } from '@/src/lib/utils';

interface ServiceCardProps {
  service: ServiceItem;
  selectedSize?: VehicleSize;
  index?: number;
}

export function ServiceCard({ service, selectedSize, index = 0 }: ServiceCardProps) {
  const { openQuoteModal } = useQuoteModal();

  const displayedPrice = (() => {
    if (service.requiresInspection) return null;
    if (selectedSize && service.priceBySize) {
      return service.priceBySize[selectedSize];
    }
    return service.priceFrom;
  })();

  const isSignature = service.tier === 'Signature';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2), ease: STUDIO_EASE }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-[12px] transition-all duration-200 hover:-translate-y-1',
        isSignature ? 'surface-gloss-gold hover:border-[#EDB635]/50' : 'surface-gloss hover:border-white/[0.18]'
      )}
    >
      {/* Image Stage */}
      <Link
        to={`/services/${service.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0E1116]"
      >
        <SafeImage
          src={service.images[0]}
          alt={`${service.name} at CARSBERG Mysuru`}
          fallbackTitle={service.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121716] via-transparent to-black/25 opacity-90" />
        {service.warranty && (
          <div className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#EDB635] bg-[#0B0D10]/92 px-2.5 py-1 rounded-[6px] border border-[#EDB635]/30">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{service.warranty}</span>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center gap-2 text-xs text-[#9BA3B0] mb-2">
          <span className={cn('font-medium', isSignature ? 'text-[#EDB635]' : 'text-[#8CB7AE]')}>
            {service.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            {service.duration}
          </span>
        </div>

        <Link to={`/services/${service.slug}`} className="group/title">
          <h3 className="font-display text-lg font-bold text-[#F2F4F7] leading-snug group-hover/title:text-white transition-colors">
            {service.name}
          </h3>
        </Link>

        <p className="mt-2.5 text-sm text-[#9BA3B0] leading-relaxed line-clamp-2 flex-1">
          {service.shortDescription}
        </p>

        {/* Footer Price + Action */}
        <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-end justify-between gap-3">
          <div>
            {service.requiresInspection ? (
              <>
                <div className="text-xs text-[#9BA3B0]">Custom Studio Estimate</div>
                <div className="text-sm font-semibold text-[#EDB635] mt-0.5">
                  Price on inspection
                </div>
              </>
            ) : (
              <>
                <div className="text-xs text-[#9BA3B0]">
                  {selectedSize ? `${selectedSize} Estimate` : 'Starting from'}
                </div>
                <div className="text-lg font-bold text-white mt-0.5">
                  <AnimatedPrice value={displayedPrice ? formatINR(displayedPrice) : '—'} />
                </div>
              </>
            )}
          </div>

          {service.requiresInspection ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openQuoteModal({ serviceName: service.name, vehicleSize: selectedSize })}
              >
                Request Quote
              </Button>
              <Button asChild variant="ghost" size="icon" className="h-9 w-9" aria-label={`View details for ${service.name}`}>
                <Link to={`/services/${service.slug}`}>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ) : (
            <Button asChild variant="secondary" size="sm">
              <Link to={`/services/${service.slug}`}>
                <span>View Details</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
