import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Rate, Segmented, Steps } from 'antd';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Sparkles,
  Shield,
  Layers,
  Armchair,
  Wrench,
  MapPin,
  Phone,
  Clock,
  Navigation,
  Calendar,
  Power,
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import studioData from '@/src/data/studio.json';
import servicesRaw from '@/src/data/services.json';
import productsRaw from '@/src/data/products.json';
import offersRaw from '@/src/data/offers.json';
import galleryRaw from '@/src/data/gallery.json';
import testimonialsRaw from '@/src/data/testimonials.json';
import type {
  BeforeAfterItem,
  OfferItem,
  ProductItem,
  ServiceCategory,
  ServiceItem,
  TestimonialItem,
  VehicleSize,
} from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useCockpit } from '@/src/context/CockpitContext';
import { useCallModal } from '@/src/context/CallModalContext';
import { CAMERA_CHAPTERS } from '@/src/three/cameraChoreography';
import { BookButton } from '@/src/components/shared/BookButton';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { ServiceCard } from '@/src/components/shared/ServiceCard';
import { ProductCard } from '@/src/components/shared/ProductCard';
import { ProductDetailModal } from '@/src/components/shared/ProductDetailModal';
import { BeforeAfterSlider } from '@/src/components/shared/BeforeAfterSlider';
import { FadeInView, STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';
import { formatIndianDate } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

const services = servicesRaw as ServiceItem[];
const products = productsRaw as ProductItem[];
const offers = offersRaw as OfferItem[];
const beforeAfterItems = galleryRaw.beforeAfter as BeforeAfterItem[];
const testimonials = testimonialsRaw as TestimonialItem[];

const CATEGORY_TILES: {
  name: ServiceCategory;
  shortLine: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    name: 'Car Wash',
    shortLine: 'Snow-foam, 3-step pressure wash & decontamination washes',
    image: '/src/assets/images/clay_iron_decon_1795804930575.jpg',
    icon: Droplets,
  },
  {
    name: 'Interior Detailing',
    shortLine: 'Dry-wash sanitization, leather conditioner & stain extraction',
    image: '/src/assets/images/tan_leather_ceramic_1795804937097.jpg',
    icon: Armchair,
  },
  {
    name: 'Exterior Detailing',
    shortLine: 'Multi-stage paint correction, trim restoration & exterior care',
    image: '/src/assets/images/hero_carsberg_studio_1795794192849.jpg',
    icon: Sparkles,
  },
  {
    name: 'Ceramic Coating',
    shortLine: '3-Year 9H & 5-Year Graphene-Ceramic studio packages',
    image: '/src/assets/images/graphene_water_beading_1795804934693.jpg',
    icon: Layers,
  },
  {
    name: 'Paint Protection',
    shortLine: 'Self-healing 8-mil gloss & stealth matte TPU PPF',
    image: '/src/assets/images/stealth_matte_ppf_1795804935672.jpg',
    icon: Shield,
  },
  {
    name: 'Maintenance',
    shortLine: 'Annual ceramic & PPF inspection, decon & hydrophobic top-up',
    image: '/src/assets/images/ceramic_maintenance_bay_1795804938218.jpg',
    icon: Wrench,
  },
];

const VEHICLE_SIZES: VehicleSize[] = ['Hatchback', 'Sedan', 'SUV', 'Luxury'];

export function HomePage() {
  useSeo({
    title: 'CARSBERG – The Car Detailing Studio | Srirampura, Mysuru',
    description:
      'From Faded to Fabulous! Professional car detailing, advanced paint protection and complete vehicle restoration. From self-healing PPF and graphene ceramic coatings to meticulous interior care, we bring precision, protection and perfection to every vehicle.',
  });

  const {
    replayCarEntry,
    driveModeConfig,
    shieldExploded,
    toggleShieldExploded,
    activeChapter,
  } = useCockpit();
  const { openCallModal } = useCallModal();

  const [selectedSize, setSelectedSize] = useState<VehicleSize>('Sedan');
  const [activeStep, setActiveStep] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [inspectProduct, setInspectProduct] = useState<ProductItem | null>(null);
  const [featuredPage, setFeaturedPage] = useState(0);

  const featuredServices = useMemo(
    () => services.filter((s) => s.isActive && s.isFeatured),
    []
  );
  const featuredOffers = useMemo(
    () => offers.filter((o) => o.isActive && o.isFeatured).slice(0, 3),
    []
  );
  const featuredProducts = useMemo(
    () => products.filter((p) => p.isActive && p.isFeatured).slice(0, 4),
    []
  );

  const visibleFeaturedServices = useMemo(() => {
    const start = featuredPage * 3;
    const slice = featuredServices.slice(start, start + 3);
    return slice.length > 0 ? slice : featuredServices.slice(0, 3);
  }, [featuredServices, featuredPage]);

  const totalFeaturedPages = Math.max(1, Math.ceil(featuredServices.length / 3));
  const currentTestimonial = testimonials[testimonialIdx] || testimonials[0];

  const handlePrevTestimonial = () => {
    setTestimonialIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNextTestimonial = () => {
    setTestimonialIdx((prev) => (prev + 1) % testimonials.length);
  };

  const jumpToChapter = (chapterId: string) => {
    const el = document.getElementById(`chapter-${chapterId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative">
      {/* FLOATING RIGHT-SIDE MOTORSPORT CHAPTER TELEMETRY RAIL (xl+ desktop) */}
      <nav
        aria-label="3D car showcase chapters"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-2.5"
      >
        {CAMERA_CHAPTERS.map((ch) => {
          const isCurrent = activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(ch.id)}
              className="group flex items-center gap-2.5 py-0.5 cursor-pointer focus-visible:outline-none"
            >
              <span
                className={cn(
                  'font-mono-num text-[10px] font-semibold tracking-wider transition-colors',
                  isCurrent
                    ? 'text-white'
                    : 'text-[#9BA3B0]/70 group-hover:text-white'
                )}
              >
                {ch.label}
              </span>
              <span
                className={cn(
                  'h-[2px] rounded-full transition-all duration-300',
                  isCurrent
                    ? 'w-7 bg-[#1B897E]'
                    : 'w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
                )}
              />
            </button>
          );
        })}
      </nav>

      {/* ===================================================================== */}
      {/* CHAPTER 01: FULL-VIEWPORT 3D ARRIVAL HERO                             */}
      {/* ===================================================================== */}
      <section
        id="chapter-hero"
        className="relative z-10 min-h-[calc(100vh-4rem)] flex flex-col justify-between"
      >
        {/* Compact Digital Instrument Cluster Trust Strip at Top */}
        <div className="w-full border-b border-white/[0.12] bg-[#0E131D]/62 backdrop-blur-sm">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-2.5 sm:py-3 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2.5">
            {studioData.stats.map((stat, idx) => {
              const fillFraction = [0.78, 0.92, 0.98, 0.85][idx] ?? 0.85;
              const radius = 15;
              const circumference = 2 * Math.PI * radius;
              const statContent = (
                <>
                  <div className="relative hidden sm:flex h-9 w-9 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden="true">
                      <circle
                        cx="18"
                        cy="18"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="2.5"
                      />
                      <motion.circle
                        cx="18"
                        cy="18"
                        r={radius}
                        fill="none"
                        stroke={idx === 2 ? '#EDB635' : '#1B897E'}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        whileInView={{ strokeDashoffset: circumference * (1 - fillFraction) }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.85, delay: idx * 0.08, ease: STUDIO_EASE }}
                      />
                    </svg>
                    <span className="absolute font-mono-num text-[9px] font-semibold text-[#D1D5DB]">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono-num text-sm sm:text-base font-bold text-white leading-tight whitespace-nowrap">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-semibold text-[#F2F4F7] leading-tight truncate">
                      {stat.label}
                    </div>
                    <div className="text-[10px] text-[#9BA3B0] leading-tight truncate">
                      {stat.context}
                    </div>
                  </div>
                </>
              );

              return stat.label === 'Google Rating' ? (
                <a
                  key={stat.label}
                  href={studioData.socials.googleReviews}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity"
                >
                  {statContent}
                </a>
              ) : (
                <div key={stat.label} className="flex items-center gap-2.5 min-w-0">
                  {statContent}
                </div>
              );
            })}
          </div>
          <div className="ambient-led-line h-[1.5px] w-full opacity-75" aria-hidden="true" />
        </div>

        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 pt-6 sm:pt-8 pb-6 flex-1 flex items-center">
          <div className="max-w-[440px] space-y-5 rounded-[14px] bg-white/[0.06] border border-white/[0.16] p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-[#C9E5D9]">
              <span className="font-mono-num text-[#1B897E]">01</span>
              <span aria-hidden="true">/</span>
              <span>Srirampura, Mysuru</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/90">{driveModeConfig.label}</span>
            </div>

            <h1
              className="font-display font-extrabold text-white tracking-tight leading-[1.06] drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]"
              style={{
                fontSize: 'clamp(2.1rem, 4vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              From Faded to Fabulous!
            </h1>

            <p className="text-sm sm:text-base text-white/90 leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]">
              Professional car detailing, advanced paint protection and complete vehicle
              restoration. From self-healing PPF and graphene ceramic coatings to meticulous
              interior care, we bring precision, protection and perfection to every vehicle.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <BookButton label="Book via WhatsApp" size="lg" />
              <Button asChild variant="outline" size="lg" className="bg-[#0D1210]/55 border-white/25 text-white hover:bg-white/15">
                <Link to="/services">
                  <span>Explore Services</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/[0.14] text-xs">
              <button
                type="button"
                onClick={toggleShieldExploded}
                className={cn(
                  'inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer',
                  shieldExploded ? 'text-[#C9E5D9]' : 'text-white/85 hover:text-white'
                )}
              >
                <Layers className="h-3.5 w-3.5 text-[#EDB635]" aria-hidden="true" />
                <span>{shieldExploded ? 'Hide 3D PPF Shield' : 'Explode 3D PPF Shield'}</span>
              </button>

              <span className="text-white/30" aria-hidden="true">|</span>

              <button
                type="button"
                onClick={replayCarEntry}
                className="inline-flex items-center gap-1.5 font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <Power className="h-3.5 w-3.5 text-[#1B897E]" aria-hidden="true" />
                <span>Replay Cabin Entry</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 pb-6 lg:pb-24 flex justify-center lg:justify-end">
          <button
            type="button"
            onClick={() => jumpToChapter('ppf')}
            className="inline-flex items-center gap-2 rounded-[8px] bg-white/[0.08] border border-white/[0.18] px-3.5 py-1.5 text-xs font-mono-num text-white hover:border-[#1B897E] transition-colors cursor-pointer"
          >
            <span>SCROLL TO ORBIT 3D CAR</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#1B897E]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CHAPTER 02: FRONT ARMOR PPF 3D DIVE + ZONE CONSOLE + 6 CATEGORIES     */}
      {/* ===================================================================== */}
      <section id="chapter-ppf" className="relative z-10">
        {/* 6 Category Tiles */}
        <div className="bg-[#0D1210]/62 border-y border-white/[0.12] py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div>
              <FadeInView className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#8CB7AE]">Crafted Treatments</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Detailing by Category
                  </h2>
                </div>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B897E] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>View all {services.filter((s) => s.isActive).length} services</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </FadeInView>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {CATEGORY_TILES.map((tile, idx) => {
                  const Icon = tile.icon;
                  const count = services.filter((s) => s.isActive && s.category === tile.name).length;
                  return (
                    <FadeInView key={tile.name} delay={idx * 0.05}>
                      <Link
                        to={`/services?category=${encodeURIComponent(tile.name)}`}
                        className="group relative block overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#121716] aspect-[16/10] hover:border-[#1B897E]/50 transition-all duration-300"
                      >
                        <SafeImage
                          src={tile.image}
                          alt={`${tile.name} service at CARSBERG Mysuru`}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/60 to-black/20" />
                        <div className="absolute inset-0 p-5 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#0B0D10]/90 border border-white/[0.12] text-[#F2F4F7] group-hover:border-[#1B897E] group-hover:text-[#1B897E] transition-colors">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="text-xs font-mono-num text-[#D1D5DB]">
                              {count} {count === 1 ? 'package' : 'packages'}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-lg font-bold text-white">
                                {tile.name}
                              </h3>
                              <ArrowRight
                                className="h-4 w-4 text-[#9BA3B0] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white"
                                aria-hidden="true"
                              />
                            </div>
                            <p className="text-xs text-[#D1D5DB] leading-relaxed line-clamp-2">
                              {tile.shortLine}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </FadeInView>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CHAPTER 03: 9H CERAMIC FLANK SWEEP + FEATURED PACKAGES                */}
      {/* ===================================================================== */}
      <section id="chapter-ceramic" className="relative z-10">
        {/* Open 3D Stage Window: Camera glides across mirror-gloss flank catching overhead hex lights */}
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 min-h-[66vh] flex items-center justify-end py-16">
          <FadeInView className="w-full max-w-[390px] rounded-[14px] bg-white/[0.07] border border-[#EDB635]/35 p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-[#EDB635] font-bold">03 / 9H CERAMIC FLANK</span>
              <span className="text-white/90">115° HYDROPHOBIC</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              Optical Depth Under Hex-Light Inspection
            </h2>
            <p className="text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Multi-stage clearcoat correction followed by dual-layer 9H Graphene-Ceramic locks in
              liquid-glass gloss and shields Mysuru daily drivers against UV fade and hard water spots.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.14] font-mono-num">
              <div>
                <div className="text-base font-bold text-white">9H</div>
                <div className="text-[10px] text-white/75">Hardness</div>
              </div>
              <div>
                <div className="text-base font-bold text-[#EDB635]">5 YR</div>
                <div className="text-[10px] text-white/75">Graphene Care</div>
              </div>
              <div>
                <div className="text-base font-bold text-white">IR</div>
                <div className="text-[10px] text-white/75">Cured Bay</div>
              </div>
            </div>
          </FadeInView>
        </div>

        {/* Featured Services Carousel with Vehicle Size Live Pricing */}
        <div className="bg-[#0D1210]/62 border-y border-white/[0.12] py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#8CB7AE]">Most Booked in Mysuru</div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Featured Detailing Packages
                </h2>
                <p className="text-sm text-[#9BA3B0] max-w-xl">
                  Select your vehicle body type below to preview transparent INR studio pricing instantly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Segmented
                  value={selectedSize}
                  onChange={(val) => setSelectedSize(val as VehicleSize)}
                  options={VEHICLE_SIZES}
                  aria-label="Select vehicle size for live pricing preview"
                />
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setFeaturedPage((p) => (p - 1 + totalFeaturedPages) % totalFeaturedPages)
                    }
                    aria-label="Previous featured services"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setFeaturedPage((p) => (p + 1) % totalFeaturedPages)}
                    aria-label="Next featured services"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={featuredPage}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25, ease: STUDIO_EASE }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {visibleFeaturedServices.map((srv, idx) => (
                  <ServiceCard
                    key={srv.id}
                    service={srv}
                    selectedSize={selectedSize}
                    index={idx}
                  />
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {Array.from({ length: totalFeaturedPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFeaturedPage(idx)}
                    aria-label={`Show featured services page ${idx + 1}`}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-200 cursor-pointer',
                      idx === featuredPage ? 'w-8 bg-[#1B897E]' : 'w-2 bg-white/20 hover:bg-white/40'
                    )}
                  />
                ))}
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F2F4F7] hover:text-[#1B897E] transition-colors"
              >
                <span>Compare all services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CHAPTER 04: CABIN GLASSHOUSE DIVE + WHY CARSBERG + BEFORE/AFTER       */}
      {/* ===================================================================== */}
      <section id="chapter-cabin" className="relative z-10">
        {/* Open 3D Stage Window: Camera orbits high over glass roof into sculpted cabin seats */}
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 min-h-[64vh] flex items-center py-16">
          <FadeInView className="w-full max-w-[390px] rounded-[14px] bg-white/[0.07] border border-white/[0.18] p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-[#8CB7AE] font-bold">04 / CABIN RESTORATION</span>
              <span className="text-[#EDB635]">DRY-STEAM + BALM</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              Factory-Matte Leather & Zero-Odor Cockpit
            </h2>
            <p className="text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Peering into our 3D right-hand-drive cockpit: we dry-steam AC vents, deep-extract
              carpets, and nourish Nappa & perforated seats without greasy silicone shine.
            </p>
            <Link
              to="/services?category=Interior%20Detailing"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8CB7AE] hover:text-white transition-colors"
            >
              <span>Explore Interior Detailing</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </FadeInView>
        </div>

        {/* Why CARSBERG + Before/After Studio Proof */}
        <div className="bg-[#0D1210]/62 border-y border-white/[0.12] py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <FadeInView className="lg:col-span-4 space-y-4">
                <div className="text-xs font-semibold text-[#8CB7AE]">The CARSBERG Standard</div>
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Built for car owners who notice every reflection.
                </h2>
                <p className="text-sm text-[#9BA3B0] leading-relaxed">
                  We operate by measurable surface discipline—calibrated inspection lighting, clearcoat
                  micron checks, and pure pH-balanced detailing chemistry.
                </p>
                <div className="pt-2">
                  <Button asChild variant="outline" size="md">
                    <Link to="/about">
                      <span>Inside Our Mysuru Studio</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </FadeInView>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {studioData.whyUs.map((item, idx) => (
                  <FadeInView key={item.id} delay={idx * 0.06}>
                    <div className="surface-gloss rounded-[12px] p-6 h-full space-y-3 hover:border-[#1B897E]/40 transition-colors">
                      <div className="font-mono-num text-xs font-semibold text-[#1B897E]">
                        {item.index}.
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                      <p className="text-sm text-[#9BA3B0] leading-relaxed">{item.description}</p>
                    </div>
                  </FadeInView>
                ))}
              </div>
            </div>

            <div className="pt-8 border-t border-white/[0.06]">
              <FadeInView className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#8CB7AE]">Measured Surface Proof</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Before & After Studio Results
                  </h2>
                  <p className="text-sm text-[#9BA3B0]">
                    Drag the divider across real studio surfaces to inspect defect removal and optical clarity.
                  </p>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B897E] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>Explore full gallery</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </FadeInView>

              <BeforeAfterSlider items={beforeAfterItems} />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CHAPTER 05: LOW WHEEL BAY SHOT + 4-GEAR FLOW + OFFERS + PRODUCTS      */}
      {/* ===================================================================== */}
      <section id="chapter-wheels" className="relative z-10">
        {/* Open 3D Stage Window: Camera drops low to spinning multi-spoke alloy & caliper */}
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 min-h-[64vh] flex items-center justify-end py-16">
          <FadeInView className="w-full max-w-[390px] rounded-[14px] bg-white/[0.07] border border-white/[0.18] p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-[#8CB7AE] font-bold">05 / WHEEL & DECON BAY</span>
              <span className="text-white/90">pH-NEUTRAL RO</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              Iron-Free Alloys, Calipers & Snow-Foam Precision
            </h2>
            <p className="text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Notice the wheels accelerate as you scroll. In our bay, dedicated barrel brushes,
              iron fallout dissolvers, and 100% RO purified water protect diamond-cut rims and calipers.
            </p>
          </FadeInView>
        </div>

        {/* 4-Gear Process + Conditional Offers + Featured Products */}
        <div className="bg-[#0D1210]/62 border-y border-white/[0.12] py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-20">
            {/* 4-Gear P·R·N·D How It Works */}
            <div>
              <FadeInView className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-2 max-w-2xl">
                  <div className="text-xs font-semibold text-[#8CB7AE]">4-Gear Studio Flow</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    How Your Studio Visit Works
                  </h2>
                </div>

                <div
                  className="inline-flex items-center gap-1 rounded-[10px] border border-white/[0.1] bg-[#121716] p-1.5"
                  role="tablist"
                  aria-label="Studio visit gear selector"
                >
                  {(['P', 'R', 'N', 'D'] as const).map((gear, idx) => {
                    const selected = activeStep === idx;
                    return (
                      <button
                        key={gear}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveStep(idx)}
                        className={cn(
                          'relative h-9 w-11 rounded-[7px] font-display text-sm font-extrabold transition-colors cursor-pointer',
                          selected ? 'text-white' : 'text-[#9BA3B0] hover:text-white'
                        )}
                      >
                        {selected && (
                          <motion.span
                            layoutId="gear-shift-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                            className="absolute inset-0 rounded-[7px] bg-[#1B897E]"
                          />
                        )}
                        <span className="relative z-10">{gear}</span>
                      </button>
                    );
                  })}
                </div>
              </FadeInView>

              <div className="surface-gloss rounded-[12px] p-6 sm:p-8 space-y-8">
                <Steps
                  current={activeStep}
                  onChange={(step) => setActiveStep(step)}
                  responsive
                  items={studioData.howItWorks.map((item, idx) => ({
                    title: item.title,
                    content: (
                      <span className="text-xs text-[#9BA3B0] hidden md:inline">
                        Gear {['P', 'R', 'N', 'D'][idx]} · Step {item.step}
                      </span>
                    ),
                  }))}
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: STUDIO_EASE }}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6 border-t border-white/[0.08]"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="font-mono-num text-xs font-semibold text-[#1B897E]">
                        Step {studioData.howItWorks[activeStep].step} of 04
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">
                        {studioData.howItWorks[activeStep].title}
                      </h3>
                      <p className="text-sm text-[#D1D5DB] leading-relaxed">
                        {studioData.howItWorks[activeStep].description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setActiveStep((prev) => (prev + 1) % studioData.howItWorks.length)
                        }
                      >
                        Next Gear
                      </Button>
                      <BookButton label="Book Slot" size="sm" />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Current Offers & Combos (hidden when offers catalog is empty) */}
            {featuredOffers.length > 0 && (
              <div className="pt-8 border-t border-white/[0.06]">
                <FadeInView className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#8CB7AE]">Studio Privileges</div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      Current Offers & Combos
                    </h2>
                  </div>
                  <Link
                    to="/offers"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B897E] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span>See all offers</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </FadeInView>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {featuredOffers.map((offer, idx) => (
                    <FadeInView key={offer.id} delay={idx * 0.06}>
                      <article className="surface-gloss-gold rounded-[12px] overflow-hidden flex flex-col h-full">
                        <div className="relative aspect-[16/9] overflow-hidden bg-[#0B0D10]">
                          <SafeImage
                            src={offer.images[0]}
                            alt={offer.name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#121716] via-black/30 to-transparent" />
                          <div className="absolute bottom-3 left-4 text-xs font-semibold text-[#EDB635] bg-[#0B0D10]/90 px-2.5 py-1 rounded-[6px] border border-[#EDB635]/35">
                            {offer.savingsText}
                          </div>
                        </div>

                        <div className="p-5 flex flex-1 flex-col justify-between gap-5">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-[#9BA3B0]">
                              <span>{offer.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-mono-num">
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                                Valid till {formatIndianDate(offer.validUntil)}
                              </span>
                            </div>
                            <h3 className="font-display text-lg font-bold text-white leading-snug">
                              {offer.name}
                            </h3>
                            <p className="text-sm text-[#9BA3B0] leading-relaxed">
                              {offer.shortDescription}
                            </p>
                          </div>

                          <BookButton
                            label="Claim via WhatsApp"
                            itemName={`${offer.name} (${offer.promoCode})`}
                            intent="claim-offer"
                            variant="gold"
                            size="sm"
                            fullWidth
                          />
                        </div>
                      </article>
                    </FadeInView>
                  ))}
                </div>
              </div>
            )}

            {/* Featured Car-Care Products */}
            <div className="pt-8 border-t border-white/[0.06]">
              <FadeInView className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#8CB7AE]">Studio Counter Lineup</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Car-Care Products
                  </h2>
                  <p className="text-sm text-[#9BA3B0]">
                    Selected Fabvé 3-cloth microfiber kit and Clarvé windshield fluid available for pickup at our studio counter.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B897E] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>Browse all products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </FadeInView>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl">
                {featuredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onInspect={setInspectProduct}
                    index={idx}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CHAPTER 06 & 07: REAR TAILLIGHT HANDOVER + REVIEWS + ABOUT + VISIT US */}
      {/* ===================================================================== */}
      <section id="chapter-rear" className="relative z-10">
        {/* Open 3D Stage Window: Rear 3/4 showcasing LED taillight bar & diffuser */}
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 min-h-[62vh] flex items-center py-16">
          <FadeInView className="w-full max-w-[390px] rounded-[14px] bg-white/[0.07] border border-[#1B897E]/45 p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-[#8CB7AE] font-bold">06 / 12-POINT HANDOVER</span>
              <span className="text-[#EDB635]">FOUNDERS-LED QC</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              Roll Out With Certified Reflections
            </h2>
            <p className="text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Every car leaves our Carsberg bay only after our founders-led inspection and
              documented maintenance guide handover.
            </p>
            <BookButton label="Reserve Your Studio Bay" size="md" />
          </FadeInView>
        </div>

        {/* Testimonials + About Story */}
        <div className="bg-[#0D1210]/68 border-t border-white/[0.12] py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-20">
            {/* Verified Mysuru Owner Testimonials */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#8CB7AE]">Verified Mysuru Owners</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    What Car Owners Say
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handlePrevTestimonial}
                    aria-label="Previous customer testimonial"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleNextTestimonial}
                    aria-label="Next customer testimonial"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="surface-gloss rounded-[12px] p-6 sm:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTestimonial.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: STUDIO_EASE }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                  >
                    <div className="lg:col-span-8 space-y-5">
                      <Rate disabled value={currentTestimonial.rating} className="text-sm" />
                      <blockquote className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                        “{currentTestimonial.shortDescription}”
                      </blockquote>
                      <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
                        {currentTestimonial.description}
                      </p>
                    </div>

                    <div className="lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-8 space-y-3">
                      <div>
                        <div className="font-display text-base font-bold text-white">
                          {currentTestimonial.customerName}
                        </div>
                        <div className="text-xs text-[#9BA3B0]">{currentTestimonial.neighborhood}</div>
                      </div>
                      <div className="pt-2 space-y-1 text-xs">
                        <div className="text-[#D1D5DB] font-semibold">
                          {currentTestimonial.carModel}
                        </div>
                        <div className="text-[#8CB7AE]">{currentTestimonial.serviceTaken}</div>
                        <div className="text-[#9BA3B0]">
                          Outcome: {currentTestimonial.outcome}
                        </div>
                        <div className="font-mono-num text-[#6B7280] pt-1">
                          {formatIndianDate(currentTestimonial.date)}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 pt-5 border-t border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {testimonials.map((t, idx) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTestimonialIdx(idx)}
                        aria-label={`View review by ${t.customerName}`}
                        className={cn(
                          'h-1.5 rounded-full transition-all duration-200 cursor-pointer',
                          idx === testimonialIdx ? 'w-8 bg-[#1B897E]' : 'w-2 bg-white/20 hover:bg-white/40'
                        )}
                      />
                    ))}
                  </div>
                  <span className="font-mono-num text-xs text-[#9BA3B0]">
                    {String(testimonialIdx + 1).padStart(2, '0')} / {String(testimonials.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>

            {/* About Snippet */}
            <div className="pt-8 border-t border-white/[0.06] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <FadeInView className="lg:col-span-6">
                <div className="h-full min-h-[300px] overflow-hidden rounded-[12px] border border-white/[0.08]">
                  <SafeImage
                    src="/src/assets/images/ceramic_maintenance_bay_1795804938218.jpg"
                    alt="Automotive detailing inspection and controlled air-drying inside a car care studio bay"
                    className="h-full w-full object-cover"
                  />
                </div>
              </FadeInView>

              <FadeInView delay={0.08} className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <div className="text-xs font-semibold text-[#8CB7AE]">Our Story · Srirampura, Mysuru</div>
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  A considered approach to automotive care, built in Mysuru.
                </h2>
                <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
                  Established on 02 September 2025 in Srirampura, CARSBERG brings together Karthik
                  Yarashi’s customer-first business discipline and Ravindra Jeevan’s 7+ years of
                  hands-on automotive detailing and inspection expertise.
                </p>
                <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
                  Across ~2,400 sq. ft. with four vehicle bays, a dedicated detailing and ceramic
                  coating area, ShineMate equipment, and a customer waiting lounge, every vehicle
                  receives honest inspection-led recommendations.
                </p>
                <div className="pt-2">
                  <Button asChild variant="secondary" size="md">
                    <Link to="/about">
                      <span>Read Our Story</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </FadeInView>
            </div>

            {/* Visit Us Map + Studio Details */}
            <div id="chapter-visit" className="pt-8 border-t border-white/[0.06]">
              <FadeInView className="space-y-2 mb-10">
                <div className="text-xs font-semibold text-[#8CB7AE]">07 / Drop By For a Free Paint Check</div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Visit CARSBERG in Srirampura, Mysuru
                </h2>
              </FadeInView>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 min-h-[340px] overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#121716]">
                  <iframe
                    title="CARSBERG – The Car Detailing Studio, Srirampura, Mysuru Map"
                    src={studioData.contact.mapEmbedUrl}
                    className="h-full w-full min-h-[340px] border-0 grayscale contrast-125 opacity-90"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                <div className="lg:col-span-5 surface-gloss rounded-[12px] p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-5">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-[#1B897E] shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-white">Studio Address</div>
                        <p className="text-sm text-[#D1D5DB] leading-relaxed">
                          {studioData.contact.addressLine1}
                          <br />
                          {studioData.contact.addressLine2}
                        </p>
                        <p className="text-xs text-[#9BA3B0]">{studioData.contact.landmark}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-[#EDB635] shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1.5 w-full">
                        <div className="text-sm font-semibold text-white">Business Hours</div>
                        {studioData.hours.map((row) => (
                          <div key={row.days} className="flex justify-between text-xs gap-4">
                            <span className="text-[#9BA3B0]">{row.days}</span>
                            <span className="font-mono-num text-[#D1D5DB]">{row.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
                    <Button asChild variant="default" className="flex-1">
                      <a
                        href={studioData.contact.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Navigation className="h-4 w-4" aria-hidden="true" />
                        <span>Get Directions</span>
                      </a>
                    </Button>
                    <Button type="button" variant="outline" className="flex-1" onClick={openCallModal}>
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Call Now</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
      />
    </div>
  );
}
