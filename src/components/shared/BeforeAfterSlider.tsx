import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { BeforeAfterItem } from '@/src/types/carsberg';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { cn } from '@/src/lib/utils';

interface BeforeAfterSliderProps {
  items: BeforeAfterItem[];
}

export function BeforeAfterSlider({ items }: BeforeAfterSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeItem = items[activeIndex] || items[0];

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, rawPercent));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsDragging(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 5));
    }
  };

  if (!activeItem) return null;

  return (
    <div className="space-y-6">
      {/* Interactive Example Selector */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Before and after examples">
        {items.map((item, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveIndex(idx);
                setPosition(50);
              }}
              className={cn(
                'relative px-4 py-2.5 text-sm font-medium rounded-[8px] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer',
                isSelected ? 'text-white' : 'text-[#9BA3B0] hover:text-white bg-[#15181D] border border-white/[0.08]'
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId="before-after-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-[8px] bg-[#1B897E] -z-0"
                />
              )}
              <span className="relative z-10">{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Draggable Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="slider"
            aria-label={`Before and after comparison for ${activeItem.title}`}
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(position)}
            className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#111419] select-none touch-none cursor-ew-resize group"
          >
            {/* AFTER layer (full width underneath) */}
            <SafeImage
              src={activeItem.afterImage}
              alt={`${activeItem.title} — ${activeItem.afterLabel}`}
              className="absolute inset-0 h-full w-full object-cover pointer-events-none"
            />

            {/* BEFORE layer (clipped dynamically using clipPath for GPU compositor performance) */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <SafeImage
                src={activeItem.beforeImage}
                alt={`${activeItem.title} — ${activeItem.beforeLabel}`}
                className="h-full w-full object-cover"
                style={activeItem.beforeFilter ? { filter: activeItem.beforeFilter } : undefined}
              />
            </div>

            {/* Subtle top/bottom contrast scrims */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            {/* Labels */}
            <div className="pointer-events-none absolute bottom-4 left-4 text-xs font-semibold text-white bg-black/85 px-3 py-1.5 rounded-[6px] border border-white/10">
              {activeItem.beforeLabel}
            </div>
            <div className="pointer-events-none absolute bottom-4 right-4 text-xs font-semibold text-white bg-black/85 px-3 py-1.5 rounded-[6px] border border-[#EDB635]/45">
              {activeItem.afterLabel}
            </div>

            {/* Divider line + tactile drag handle */}
            <div
              className="pointer-events-none absolute inset-y-0 w-[2px] bg-white/90 shadow-[0_0_16px_rgba(0,0,0,0.9)]"
              style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
            >
              <div
                className={cn(
                  'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#0B0D10]/95 border-2 border-white text-white shadow-[0_6px_20px_rgba(0,0,0,0.65)] transition-transform duration-150',
                  isDragging && 'scale-110 border-[#1B897E]'
                )}
              >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* Contextual Transformation Details */}
        <div className="lg:col-span-4 flex">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: STUDIO_EASE }}
              className="surface-gloss rounded-[12px] p-6 flex flex-col justify-between w-full"
            >
              <div className="space-y-4">
                <div className="text-xs font-medium text-[#EDB635]">
                  {activeItem.serviceName}
                </div>
                <h3 className="font-display text-xl font-bold text-[#F2F4F7] leading-snug">
                  {activeItem.title}
                </h3>
                <p className="text-sm font-medium text-[#D1D5DB]">{activeItem.vehicle}</p>
                <p className="text-sm text-[#9BA3B0] leading-relaxed">{activeItem.summary}</p>
              </div>

              <div className="mt-6 pt-5 border-t border-white/[0.08] space-y-4">
                <div>
                  <div className="text-xs text-[#9BA3B0] mb-1">Measured Result</div>
                  <div className="font-mono-num text-sm font-semibold text-[#F2F4F7]">
                    {activeItem.metric}
                  </div>
                </div>
                <Link
                  to={`/services/${activeItem.serviceSlug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#8CB7AE] hover:text-white transition-colors"
                >
                  <span>Explore {activeItem.serviceName}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
