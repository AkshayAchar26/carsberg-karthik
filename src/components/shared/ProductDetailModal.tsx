import React from 'react';
import { Modal } from 'antd';
import { Check, MapPin } from 'lucide-react';
import type { ProductItem } from '@/src/types/carsberg';
import { ProductShowcaseVisual } from '@/src/components/shared/ProductShowcaseVisual';
import { StatusBadge } from '@/src/components/shared/StatusBadge';
import { BookButton } from '@/src/components/shared/BookButton';
import { Button } from '@/src/components/ui/button';
import { formatINR } from '@/src/lib/format';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  return (
    <Modal
      open={Boolean(product)}
      onCancel={onClose}
      footer={null}
      width={720}
      centered
      destroyOnHidden
      title={
        product ? (
          <div>
            <div className="text-xs text-[#9BA3B0]">
              {product.category} · {product.volume}
            </div>
            <div className="font-display text-lg font-bold text-[#F2F4F7] mt-0.5">
              {product.name}
            </div>
          </div>
        ) : null
      }
    >
      {product && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
          <div className="md:col-span-5">
            <div className="aspect-[4/3] md:aspect-square overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0B0D10]">
              <ProductShowcaseVisual product={product} />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#9BA3B0]">
              <span>{product.duration}</span>
              <StatusBadge
                label={product.stockLabel}
                variant={product.stockLabel === 'In stock' ? 'success' : 'warning'}
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-num text-2xl font-bold text-white">
                  {formatINR(product.priceFrom)}
                </span>
                <span className="text-xs text-[#9BA3B0]">MRP inclusive of taxes</span>
              </div>

              <p className="text-sm text-[#D1D5DB] leading-relaxed">{product.description}</p>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-white">Key Highlights</div>
                <ul className="space-y-1.5">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-[#9BA3B0]">
                      <Check className="h-3.5 w-3.5 text-[#1B897E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-white">How to Use</div>
                <ol className="space-y-1.5 list-decimal list-inside text-xs text-[#9BA3B0]">
                  {product.howToUse.map((step) => (
                    <li key={step} className="leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#9BA3B0]">
                <MapPin className="h-3.5 w-3.5 text-[#1B897E] shrink-0" aria-hidden="true" />
                <span>Available for in-studio pickup at Srirampura, Mysuru.</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <BookButton
                  label="Enquire on WhatsApp"
                  itemName={product.name}
                  intent="enquire-product"
                  className="flex-1"
                />
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
