import React from 'react';
import { motion } from 'motion/react';
import { Eye } from 'lucide-react';
import type { ProductItem } from '@/src/types/carsberg';
import { ProductShowcaseVisual } from '@/src/components/shared/ProductShowcaseVisual';
import { StatusBadge } from '@/src/components/shared/StatusBadge';
import { BookButton } from '@/src/components/shared/BookButton';
import { Button } from '@/src/components/ui/button';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { formatINR } from '@/src/lib/format';

interface ProductCardProps {
  product: ProductItem;
  onInspect: (product: ProductItem) => void;
  index?: number;
}

/**
 * Read-only Phase 1 product card keeping identical geometry to the Phase 5 store layout.
 */
export function ProductCard({ product, onInspect, index = 0 }: ProductCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.2), ease: STUDIO_EASE }}
      className="group surface-gloss flex flex-col overflow-hidden rounded-[12px] transition-all duration-200 hover:-translate-y-1 hover:border-white/[0.18]"
    >
      <button
        type="button"
        onClick={() => onInspect(product)}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0E1116] text-left cursor-pointer"
        aria-label={`View details for ${product.name}`}
      >
        <ProductShowcaseVisual
          product={product}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15181D] via-transparent to-transparent opacity-80" />
        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-[6px] bg-[#0B0D10]/92 px-2.5 py-1 text-xs font-medium text-white opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Quick View
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#9BA3B0] mb-2">
          <span>
            {product.category} <span aria-hidden="true">·</span> {product.volume}
          </span>
          <StatusBadge
            label={product.stockLabel}
            variant={product.stockLabel === 'In stock' ? 'success' : 'warning'}
          />
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-display text-base font-bold text-[#F2F4F7] leading-snug group-hover:text-white transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-2 text-sm text-[#9BA3B0] leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="font-mono-num text-lg font-bold text-white">
              {formatINR(product.priceFrom)}
            </span>
            <span className="text-xs text-[#9BA3B0]">{product.duration}</span>
          </div>

          <div className="flex items-center gap-2">
            <BookButton
              label="Enquire"
              itemName={product.name}
              intent="enquire-product"
              variant="default"
              size="sm"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onInspect(product)}
            >
              Details
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
