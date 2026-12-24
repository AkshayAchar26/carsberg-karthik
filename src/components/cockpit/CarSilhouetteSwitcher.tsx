import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { VehicleSize } from '@/src/types/carsberg';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { useCockpit } from '@/src/context/CockpitContext';
import { assetUrl } from '@/src/lib/assetUrl';
import { cn } from '@/src/lib/utils';

interface CarSilhouetteSwitcherProps {
  selectedSize: VehicleSize;
  onSelectSize: (size: VehicleSize) => void;
}

const SILHOUETTES: Record<
  VehicleSize,
  {
    imageSrc: string;
    examples: string;
    clearanceNote: string;
  }
> = {
  Hatchback: {
    imageSrc: assetUrl('/assets/vehicles/hatchback.png'),
    examples: 'Swift, Baleno, i20, Polo, Mini Cooper',
    clearanceNote: 'Compact Bay Tier',
  },
  Sedan: {
    imageSrc: assetUrl('/assets/vehicles/sedan.png'),
    examples: 'City, Virtus, Slavia, Verna, Camry',
    clearanceNote: 'Executive Bay Tier',
  },
  SUV: {
    imageSrc: assetUrl('/assets/vehicles/suv.png'),
    examples: 'Creta, XUV700, Harrier, Fortuner, Compass',
    clearanceNote: 'High-Roof Bay Tier',
  },
  Luxury: {
    imageSrc: assetUrl('/assets/vehicles/luxury.png'),
    examples: 'BMW, Mercedes-Benz, Audi, Porsche, Volvo',
    clearanceNote: 'Flagship Studio Tier',
  },
};

const VEHICLE_SIZES: VehicleSize[] = ['Hatchback', 'Sedan', 'SUV', 'Luxury'];

/**
 * Interactive Drive-In Vehicle Size Stage.
 * Smoothly animates a side-profile car rolling into the studio bay as the user
 * toggles Hatchback, Sedan, SUV, or Luxury—making service pricing selection feel tactile.
 */
export function CarSilhouetteSwitcher({
  selectedSize,
  onSelectSize,
}: CarSilhouetteSwitcherProps) {
  const { driveModeConfig } = useCockpit();
  const active = SILHOUETTES[selectedSize];

  return (
    <div className="surface-gloss rounded-[12px] p-5 sm:p-6 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Size Selector Buttons */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#EDB635]">Drive Your Vehicle Into the Bay</div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Select Your Body Type for Live INR Pricing
            </h2>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2"
            role="radiogroup"
            aria-label="Vehicle body type selector"
          >
            {VEHICLE_SIZES.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectSize(size)}
                  className={cn(
                    'relative rounded-[8px] px-3.5 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer',
                    isSelected
                      ? 'text-white'
                      : 'bg-[#101318] border border-white/[0.08] text-[#9BA3B0] hover:text-white'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="bay-car-size-active"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-[8px] bg-[#1B897E]"
                    />
                  )}
                  <span className="relative z-10">{size}</span>
                </button>
              );
            })}
          </div>

          <div className="text-xs text-[#9BA3B0]">
            Examples: <span className="text-[#D1D5DB]">{active.examples}</span>
          </div>
        </div>

        {/* Right: Animated Rolling Car Side-Profile Bay Stage */}
        <div className="lg:col-span-7 relative rounded-[10px] bg-[#0B0D10] border border-white/[0.08] px-4 py-5 overflow-hidden">
          {/* Overhead Hex Inspection Light Reflection Bar */}
          <div className="mx-auto mb-3 flex justify-center gap-3 opacity-80" aria-hidden="true">
            <span className="h-[2px] w-16 rounded-full bg-white/70 shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
            <span
              className="h-[2px] w-24 rounded-full"
              style={{
                backgroundColor: driveModeConfig.ambientHex,
                boxShadow: `0 0 14px ${driveModeConfig.ambientHex}`,
              }}
            />
            <span className="h-[2px] w-16 rounded-full bg-white/70 shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedSize}
              initial={{ opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -36 }}
              transition={{ duration: 0.34, ease: STUDIO_EASE }}
              className="relative flex flex-col items-center"
            >
              <div className="relative w-full max-w-[440px]">
                {/* Subtle Ambient Bay Floor Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[6px] left-1/2 -translate-x-1/2 h-4 w-[82%] rounded-full blur-xl opacity-35"
                  style={{ backgroundColor: driveModeConfig.ambientHex }}
                />

                <img
                  src={active.imageSrc}
                  alt={`${selectedSize} vehicle profile in detailing bay`}
                  width={940}
                  height={374}
                  draggable={false}
                  className="relative z-10 block w-full h-auto select-none pointer-events-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]"
                />
              </div>

              <div className="mt-2 flex items-center gap-2 text-xs font-mono-num text-[#9BA3B0]">
                <span className="text-white font-semibold">{selectedSize}</span>
                <span aria-hidden="true">·</span>
                <span>{active.clearanceNote}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
