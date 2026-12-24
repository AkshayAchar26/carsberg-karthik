import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { VehicleSize } from '@/src/types/carsberg';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { useCockpit } from '@/src/context/CockpitContext';
import { cn } from '@/src/lib/utils';

interface CarSilhouetteSwitcherProps {
  selectedSize: VehicleSize;
  onSelectSize: (size: VehicleSize) => void;
}

const SILHOUETTES: Record<
  VehicleSize,
  {
    bodyPath: string;
    glassPath: string;
    frontWheelX: number;
    rearWheelX: number;
    wheelR: number;
    wheelY: number;
    examples: string;
    clearanceNote: string;
  }
> = {
  Hatchback: {
    bodyPath:
      'M58 98 L68 62 Q82 44 128 43 L194 43 Q226 45 248 66 L284 72 Q296 76 296 98 Z',
    glassPath: 'M92 64 L112 49 L190 49 Q214 51 232 65 Z',
    rearWheelX: 108,
    frontWheelX: 250,
    wheelR: 18,
    wheelY: 98,
    examples: 'Swift, Baleno, i20, Polo, Mini Cooper',
    clearanceNote: 'Compact Bay Tier',
  },
  Sedan: {
    bodyPath:
      'M34 98 L44 68 L84 62 Q108 42 152 41 L206 41 Q236 44 260 66 L306 72 Q320 76 320 98 Z',
    glassPath: 'M102 64 Q122 47 154 47 L202 47 Q226 49 246 65 Z',
    rearWheelX: 98,
    frontWheelX: 268,
    wheelR: 18,
    wheelY: 98,
    examples: 'City, Virtus, Slavia, Verna, Camry',
    clearanceNote: 'Executive Bay Tier',
  },
  SUV: {
    bodyPath:
      'M40 96 L46 48 Q56 34 92 34 L214 34 Q240 36 258 60 L306 64 Q320 68 320 96 Z',
    glassPath: 'M64 58 L74 41 L210 41 Q230 43 244 59 Z',
    rearWheelX: 98,
    frontWheelX: 266,
    wheelR: 21,
    wheelY: 96,
    examples: 'Creta, XUV700, Harrier, Fortuner, Compass',
    clearanceNote: 'High-Roof Bay Tier',
  },
  Luxury: {
    bodyPath:
      'M26 98 L36 72 L78 66 Q114 44 166 43 L218 43 Q250 47 272 67 L322 72 Q336 76 334 98 Z',
    glassPath: 'M104 66 Q130 49 168 49 L214 49 Q238 51 258 66 Z',
    rearWheelX: 94,
    frontWheelX: 278,
    wheelR: 19,
    wheelY: 98,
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
              initial={{ opacity: 0, x: -36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 36 }}
              transition={{ duration: 0.34, ease: STUDIO_EASE }}
              className="flex flex-col items-center"
            >
              <svg
                viewBox="0 0 360 126"
                className="w-full max-w-[410px] h-auto"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label={`${selectedSize} vehicle profile in detailing bay`}
              >
                {/* Ground Shadow */}
                <ellipse cx="180" cy="116" rx="146" ry="5" fill="rgba(0,0,0,0.85)" />

                {/* Sculpted Body */}
                <path
                  d={active.bodyPath}
                  fill="#191E28"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.6"
                />

                {/* Glasshouse */}
                <path
                  d={active.glassPath}
                  fill="#0A0C10"
                  stroke={driveModeConfig.ambientHex}
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />

                {/* Headlight & Taillight Accents */}
                <rect x="304" y="79" width="14" height="4" rx="2" fill="#FFFFFF" />
                <rect x="42" y="76" width="12" height="4" rx="2" fill="#E68D33" />

                {/* Rotating Alloy Wheels */}
                {[active.rearWheelX, active.frontWheelX].map((cx) => (
                  <motion.g
                    key={cx}
                    initial={{ rotate: -140 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.45, ease: STUDIO_EASE }}
                    style={{ transformOrigin: `${cx}px ${active.wheelY}px` }}
                  >
                    <circle
                      cx={cx}
                      cy={active.wheelY}
                      r={active.wheelR}
                      fill="#0B0D10"
                      stroke="#9BA3B0"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx={cx}
                      cy={active.wheelY}
                      r={active.wheelR * 0.56}
                      fill="#1B2028"
                      stroke="rgba(255,255,255,0.25)"
                      strokeWidth="1"
                    />
                    <line
                      x1={cx - 8}
                      y1={active.wheelY}
                      x2={cx + 8}
                      y2={active.wheelY}
                      stroke="#EDB635"
                      strokeWidth="1.5"
                    />
                    <line
                      x1={cx}
                      y1={active.wheelY - 8}
                      x2={cx}
                      y2={active.wheelY + 8}
                      stroke="#EDB635"
                      strokeWidth="1.5"
                    />
                  </motion.g>
                ))}
              </svg>

              <div className="mt-1 flex items-center gap-2 text-xs font-mono-num text-[#9BA3B0]">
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
