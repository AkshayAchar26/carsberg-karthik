import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Segmented } from 'antd';
import { ArrowRight, Clock, ShieldCheck, Crosshair } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import servicesRaw from '@/src/data/services.json';
import type { ServiceCategory, ServiceItem, VehicleSize } from '@/src/types/carsberg';
import { useCockpit, type DriveModeKey } from '@/src/context/CockpitContext';
import { useQuoteModal } from '@/src/context/QuoteModalContext';
import { BookButton } from '@/src/components/shared/BookButton';
import { AnimatedPrice, STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';
import { formatINR } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

const services = servicesRaw as ServiceItem[];
const VEHICLE_SIZES: VehicleSize[] = ['Hatchback', 'Sedan', 'SUV', 'Luxury'];

interface CarZone {
  id: string;
  label: string;
  areaLabel: string;
  category: ServiceCategory;
  driveMode: DriveModeKey;
  highlightColor: string;
  summary: string;
  /** Pin coordinates on the 320x540 top-down luxury coupe SVG */
  pinX: number;
  pinY: number;
}

const CAR_ZONES: CarZone[] = [
  {
    id: 'front',
    label: 'Bonnet & Front Bumper',
    areaLabel: 'High-Impact Highway Armor',
    category: 'Paint Protection',
    driveMode: 'ppf',
    highlightColor: '#C9E5D9',
    summary: 'Guard against Mysuru–Bengaluru expressway stone chips with 8-mil self-healing TPU PPF.',
    pinX: 160,
    pinY: 112,
  },
  {
    id: 'cabin',
    label: 'Cabin & Leather Seats',
    areaLabel: 'Interior Sanitization & Matte Care',
    category: 'Interior Detailing',
    driveMode: 'wash',
    highlightColor: '#8CB7AE',
    summary: 'Dry-steam sterilization, deep carpet extraction, and breathable Nappa leather ceramic protection.',
    pinX: 160,
    pinY: 265,
  },
  {
    id: 'body',
    label: 'Clearcoat & Body Panels',
    areaLabel: '9H & 5-Year Graphene Coating',
    category: 'Ceramic Coating',
    driveMode: 'ceramic',
    highlightColor: '#EDB635',
    summary: 'Covalent glass-like barrier delivering extreme hydrophobic beading and showroom depth.',
    pinX: 236,
    pinY: 315,
  },
  {
    id: 'polish',
    label: 'Rear Quarters & Gloss',
    areaLabel: 'Multi-Stage Swirl Correction',
    category: 'Exterior Detailing',
    driveMode: 'polish',
    highlightColor: '#1B897E',
    summary: 'Micron-measured ShineMate multi-stage compounding and jewelling polish removing up to 85% of wash swirls.',
    pinX: 160,
    pinY: 424,
  },
  {
    id: 'wheels',
    label: 'Snow-Foam & Alloy Bay',
    areaLabel: 'Safe Routine Washing',
    category: 'Car Wash',
    driveMode: 'wash',
    highlightColor: '#8CB7AE',
    summary: 'Purified RO snow-foam pre-soak, 3-step manual pressure wash, and touchless warm-air drying.',
    pinX: 74,
    pinY: 162,
  },
];

export function CarZoneSelector() {
  const { setDriveMode } = useCockpit();
  const { openQuoteModal } = useQuoteModal();
  const [activeZoneId, setActiveZoneId] = useState<string>('body');
  const [vehicleSize, setVehicleSize] = useState<VehicleSize>('Sedan');

  const activeZone = useMemo(
    () => CAR_ZONES.find((z) => z.id === activeZoneId) || CAR_ZONES[0],
    [activeZoneId]
  );

  const zoneServices = useMemo(
    () => services.filter((s) => s.isActive && s.category === activeZone.category),
    [activeZone.category]
  );

  const handleSelectZone = (zone: CarZone) => {
    setActiveZoneId(zone.id);
    setDriveMode(zone.driveMode);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Left: Interactive Top-Down Luxury Coupe Detailing Bay Blueprint */}
      <div className="lg:col-span-5 surface-gloss rounded-[12px] p-6 relative overflow-hidden flex flex-col justify-between">
        {/* Subtle Overhead Hex-Grid Lighting Hint */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[#D1D5DB]">
            <Crosshair className="h-3.5 w-3.5 text-[#1B897E]" aria-hidden="true" />
            <span>Interactive Vehicle Bay</span>
          </div>
          <span className="font-mono-num text-[11px] text-[#9BA3B0]">
            Tap any zone on the car
          </span>
        </div>

        {/* Precision Top-Down Sports Coupe SVG */}
        <div className="relative mx-auto w-full max-w-[300px] my-2">
          <svg
            viewBox="0 0 320 540"
            className="w-full h-auto drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Interactive top-down car detailing zone map"
          >
            {/* Studio Bay Floor Markers */}
            <rect
              x="22"
              y="18"
              width="276"
              height="504"
              rx="20"
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="6 6"
            />

            {/* Subtle Ambient Under-Car Glow */}
            <ellipse
              cx="160"
              cy="270"
              rx="105"
              ry="218"
              fill={activeZone.highlightColor}
              fillOpacity="0.09"
            />

            {/* 4 Wheels */}
            <rect x="52" y="102" width="18" height="66" rx="6" fill="#0B0D10" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            <rect x="250" y="102" width="18" height="66" rx="6" fill="#0B0D10" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            <rect x="52" y="362" width="18" height="68" rx="6" fill="#0B0D10" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            <rect x="250" y="362" width="18" height="68" rx="6" fill="#0B0D10" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />

            {/* Side Mirrors */}
            <path d="M62 192 L44 198 Q40 202 46 208 L65 207 Z" fill="#1E232C" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" />
            <path d="M258 192 L276 198 Q280 202 274 208 L255 207 Z" fill="#1E232C" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" />

            {/* Sculpted Main Coupe Chassis */}
            <path
              d="M110 42 Q160 28 210 42 Q242 54 252 94 L256 184 Q260 270 256 356 L250 442 Q240 486 206 498 Q160 510 114 498 Q80 486 70 442 L64 356 Q60 270 64 184 L68 94 Q78 54 110 42 Z"
              fill="#151921"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="1.8"
            />

            {/* Highlight Overlay: Front Bumper & Bonnet (PPF Zone) */}
            <path
              d="M110 44 Q160 32 210 44 Q238 56 247 94 L249 178 Q160 166 71 178 L73 94 Q82 56 110 44 Z"
              fill={activeZoneId === 'front' ? activeZone.highlightColor : 'transparent'}
              fillOpacity={activeZoneId === 'front' ? 0.2 : 0}
              stroke={activeZoneId === 'front' ? activeZone.highlightColor : 'rgba(255,255,255,0.08)'}
              strokeWidth={activeZoneId === 'front' ? 2 : 1}
              className="cursor-pointer transition-all duration-300"
              onClick={() => handleSelectZone(CAR_ZONES[0])}
            />

            {/* Highlight Overlay: Body & Side Flanks (Ceramic Zone) */}
            <path
              d="M71 180 L249 180 L252 356 L68 356 Z"
              fill={activeZoneId === 'body' ? activeZone.highlightColor : 'transparent'}
              fillOpacity={activeZoneId === 'body' ? 0.14 : 0}
              stroke={activeZoneId === 'body' ? activeZone.highlightColor : 'transparent'}
              strokeWidth={activeZoneId === 'body' ? 1.8 : 0}
              className="cursor-pointer transition-all duration-300"
              onClick={() => handleSelectZone(CAR_ZONES[2])}
            />

            {/* Highlight Overlay: Rear Deck & Quarters (Paint Correction Zone) */}
            <path
              d="M68 356 Q160 368 252 356 L246 442 Q236 482 204 494 Q160 505 116 494 Q84 482 74 442 Z"
              fill={activeZoneId === 'polish' ? activeZone.highlightColor : 'transparent'}
              fillOpacity={activeZoneId === 'polish' ? 0.2 : 0}
              stroke={activeZoneId === 'polish' ? activeZone.highlightColor : 'rgba(255,255,255,0.08)'}
              strokeWidth={activeZoneId === 'polish' ? 2 : 1}
              className="cursor-pointer transition-all duration-300"
              onClick={() => handleSelectZone(CAR_ZONES[3])}
            />

            {/* Windshield + Panoramic Glass Cabin (Interior Detailing Zone) */}
            <path
              d="M98 178 Q160 162 222 178 L230 236 Q232 292 222 346 Q160 360 98 346 Q88 292 90 236 Z"
              fill={activeZoneId === 'cabin' ? '#8CB7AE' : '#0B0D10'}
              fillOpacity={activeZoneId === 'cabin' ? 0.28 : 0.92}
              stroke={activeZoneId === 'cabin' ? '#8CB7AE' : 'rgba(255,255,255,0.22)'}
              strokeWidth={activeZoneId === 'cabin' ? 2 : 1.4}
              className="cursor-pointer transition-all duration-300"
              onClick={() => handleSelectZone(CAR_ZONES[1])}
            />

            {/* Twin LED DRL Headlights */}
            <path d="M84 62 Q104 48 124 46" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
            <path d="M236 62 Q216 48 196 46" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />

            {/* Full-Width Rear Accent Bar */}
            <path d="M98 486 Q160 500 222 486" stroke="#1B897E" strokeWidth="3.5" strokeLinecap="round" />

            {/* Interactive Zone Hotspot Nodes */}
            {CAR_ZONES.map((zone) => {
              const selected = zone.id === activeZoneId;
              return (
                <g
                  key={zone.id}
                  onClick={() => handleSelectZone(zone)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${zone.label} for ${zone.category}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectZone(zone);
                    }
                  }}
                >
                  <circle
                    cx={zone.pinX}
                    cy={zone.pinY}
                    r={selected ? 18 : 13}
                    fill={zone.highlightColor}
                    fillOpacity={selected ? 0.25 : 0.12}
                  />
                  <circle
                    cx={zone.pinX}
                    cy={zone.pinY}
                    r={selected ? 8 : 6}
                    fill={selected ? zone.highlightColor : '#0B0D10'}
                    stroke={zone.highlightColor}
                    strokeWidth="2.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Quick Zone Selection Buttons Below Silhouette */}
        <div className="flex flex-wrap justify-center gap-1.5 pt-2">
          {CAR_ZONES.map((zone) => {
            const active = zone.id === activeZoneId;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => handleSelectZone(zone)}
                className={cn(
                  'px-2.5 py-1.5 rounded-[6px] text-xs font-medium transition-all cursor-pointer whitespace-nowrap',
                  active
                    ? 'bg-[#1B897E] text-white'
                    : 'bg-[#101513] text-[#9BA3B0] border border-white/[0.08] hover:text-white'
                )}
              >
                {zone.category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Center Infotainment Display Showing Selected Zone Services */}
      <div className="lg:col-span-7 surface-gloss rounded-[12px] p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          {/* Infotainment Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: STUDIO_EASE }}
                className="space-y-1"
              >
                <div className="text-xs font-semibold text-[#EDB635]">
                  {activeZone.areaLabel}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {activeZone.label}
                </h3>
                <p className="text-sm text-[#9BA3B0]">{activeZone.summary}</p>
              </motion.div>
            </AnimatePresence>

            <div className="shrink-0">
              <Segmented
                value={vehicleSize}
                onChange={(val) => setVehicleSize(val as VehicleSize)}
                options={VEHICLE_SIZES}
                size="small"
                aria-label="Vehicle size estimate"
              />
            </div>
          </div>

          {/* Matching Services for Touched Car Zone */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeZone.id}-${vehicleSize}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.22, ease: STUDIO_EASE }}
              className="space-y-4"
            >
              {zoneServices.map((srv) => {
                const sizePrice =
                  !srv.requiresInspection && srv.priceBySize
                    ? srv.priceBySize[vehicleSize]
                    : srv.priceFrom;

                return (
                  <div
                    key={srv.id}
                    className="rounded-[10px] border border-white/[0.08] bg-[#101318] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-white/[0.18] transition-colors"
                  >
                    <div className="space-y-1.5 max-w-md">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA3B0]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {srv.duration}
                        </span>
                        {srv.warranty && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#EDB635]">
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              {srv.warranty}
                            </span>
                          </>
                        )}
                      </div>
                      <Link
                        to={`/services/${srv.slug}`}
                        className="block font-display text-base font-bold text-white hover:text-[#8CB7AE] transition-colors"
                      >
                        {srv.name}
                      </Link>
                      <p className="text-xs text-[#9BA3B0] leading-relaxed">
                        {srv.shortDescription}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 border-t sm:border-t-0 border-white/[0.06] pt-3 sm:pt-0">
                      <div className="text-left sm:text-right">
                        {srv.requiresInspection ? (
                          <div className="text-sm font-semibold text-[#EDB635]">
                            Price on inspection
                          </div>
                        ) : (
                          <>
                            <div className="text-[11px] text-[#9BA3B0]">{vehicleSize}</div>
                            <div className="text-lg font-bold text-white">
                              <AnimatedPrice value={sizePrice ? formatINR(sizePrice) : '—'} />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {srv.requiresInspection ? (
                          <Button
                            size="sm"
                            variant="gold"
                            onClick={() =>
                              openQuoteModal({ serviceName: srv.name, vehicleSize })
                            }
                          >
                            Request Quote
                          </Button>
                        ) : (
                          <BookButton
                            label="Book"
                            itemName={srv.name}
                            vehicleSize={vehicleSize}
                            size="sm"
                            showIcon={false}
                          />
                        )}
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/services/${srv.slug}`}>Details</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Infotainment Strip */}
        <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#9BA3B0]">
            Selecting a zone tunes cabin ambient lighting and displays studio bay packages.
          </span>
          <Link
            to={`/services?category=${encodeURIComponent(activeZone.category)}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8CB7AE] hover:text-white transition-colors whitespace-nowrap"
          >
            <span>Explore all {activeZone.category}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
