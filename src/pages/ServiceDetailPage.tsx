import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Modal, Steps } from 'antd';
import {
  ChevronRight,
  Clock,
  ShieldCheck,
  Check,
  Phone,
  Info,
  Sparkles,
  FileSearch,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import servicesRaw from '@/src/data/services.json';
import studioData from '@/src/data/studio.json';
import type { ServiceItem, VehicleSize } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useQuoteModal } from '@/src/context/QuoteModalContext';
import { useCallModal } from '@/src/context/CallModalContext';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { BookButton } from '@/src/components/shared/BookButton';
import { ServiceCard } from '@/src/components/shared/ServiceCard';
import { AnimatedPrice, STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/src/components/ui/accordion';
import { formatINR } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

const services = servicesRaw as ServiceItem[];
const VEHICLE_SIZES: VehicleSize[] = ['Hatchback', 'Sedan', 'SUV', 'Luxury'];

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { openQuoteModal } = useQuoteModal();
  const { openCallModal } = useCallModal();

  const service = useMemo(
    () => services.find((item) => item.slug === slug),
    [slug]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<VehicleSize>('Sedan');

  useSeo({
    title: service
      ? `${service.name} | CARSBERG Mysuru`
      : 'Service Not Found | CARSBERG Mysuru',
    description: service
      ? service.shortDescription
      : 'Explore car detailing packages at CARSBERG – The Car Detailing Studio in Srirampura, Mysuru.',
  });

  const relatedServices = useMemo(() => {
    if (!service) return [];
    const sameCategory = services.filter(
      (s) => s.id !== service.id && s.category === service.category
    );
    const others = services.filter(
      (s) => s.id !== service.id && s.category !== service.category && s.isFeatured
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [service]);

  if (!service) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold text-white">Service Not Found</h1>
        <p className="text-sm text-[#9BA3B0]">
          The detailing package you requested is unavailable or has been updated.
        </p>
        <Button asChild variant="default">
          <Link to="/services">Back to All Services</Link>
        </Button>
      </div>
    );
  }

  const activeImage = service.images[activeImageIdx] || service.images[0];
  const selectedPrice =
    !service.requiresInspection && service.priceBySize
      ? service.priceBySize[selectedSize]
      : service.priceFrom;

  return (
    <div className="bg-[#0B0D10]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-white/[0.08] bg-[#0D1210]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-3.5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#9BA3B0]">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link to="/services" className="hover:text-white transition-colors">
              Services
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              to={`/services?category=${encodeURIComponent(service.category)}`}
              className="hover:text-white transition-colors"
            >
              {service.category}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-[#F2F4F7] font-medium">{service.name}</span>
          </nav>
        </div>
      </div>

      {/* Top Split: Gallery + Pricing & Booking Box */}
      <section className="py-10 lg:py-14 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Image Gallery */}
            <div className="lg:col-span-7 space-y-4">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#121716] group">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImage}
                    initial={{ opacity: 0.35 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.22, ease: STUDIO_EASE }}
                    className="h-full w-full"
                  >
                    <SafeImage
                      src={activeImage}
                      alt={`${service.name} studio photo ${activeImageIdx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Inspect full-resolution photo"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-[8px] bg-black/75 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-black transition-colors cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect Photo</span>
                </button>
              </div>

              {/* Thumbnail Strip */}
              {service.images.length > 1 && (
                <div className="flex items-center gap-3">
                  {service.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View image ${idx + 1} of ${service.name}`}
                      className={cn(
                        'relative aspect-[4/3] w-24 overflow-hidden rounded-[8px] border-2 transition-all cursor-pointer',
                        idx === activeImageIdx
                          ? 'border-[#1B897E] opacity-100'
                          : 'border-white/[0.1] opacity-60 hover:opacity-100'
                      )}
                    >
                      <SafeImage
                        src={img}
                        alt={`${service.name} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Service Overview, Price by Size or Inspection Quote, Primary Actions */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA3B0]">
                  <span className="font-semibold text-[#8CB7AE]">{service.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {service.duration}
                  </span>
                  {service.warranty && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#C9E5D9]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#1B897E]" aria-hidden="true" />
                        {service.warranty}
                      </span>
                    </>
                  )}
                </div>

                <h1
                  className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {service.name}
                </h1>

                <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
                  {service.description}
                </p>
              </div>

              {/* Pricing Card (Fixed Size Table OR Inspection FR-CUS-014) */}
              {service.requiresInspection ? (
                <div className="surface-gloss-gold rounded-[12px] p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <FileSearch className="h-5 w-5 text-[#EDB635] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <div className="font-display text-lg font-bold text-[#EDB635]">
                        Price on inspection
                      </div>
                      <p className="text-xs text-[#D1D5DB] leading-relaxed">
                        This specialist treatment is quoted transparently after a free 10-minute
                        physical clearcoat & panel check at our Carsberg studio.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <Button
                      type="button"
                      variant="gold"
                      size="lg"
                      className="flex-1"
                      onClick={() => openQuoteModal({ serviceName: service.name })}
                    >
                      Request a Quote
                    </Button>
                    <BookButton
                      label="WhatsApp Desk"
                      itemName={service.name}
                      variant="outline"
                      size="lg"
                    />
                  </div>
                </div>
              ) : (
                <div className="surface-gloss rounded-[12px] p-5 space-y-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#9BA3B0]">
                        Selected Estimate ({selectedSize})
                      </div>
                      <div className="text-3xl font-extrabold text-white mt-1">
                        <AnimatedPrice value={selectedPrice ? formatINR(selectedPrice) : '—'} />
                      </div>
                    </div>
                    <div className="text-right text-xs text-[#9BA3B0]">
                      <div>Duration</div>
                      <div className="font-mono-num text-[#F2F4F7] font-semibold mt-0.5">
                        {service.duration}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Size Selector Table */}
                  {service.priceBySize && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-[#9BA3B0]">
                        Choose vehicle body size
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {VEHICLE_SIZES.map((size) => {
                          const active = selectedSize === size;
                          const price = service.priceBySize![size];
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                               className={cn(
                                'relative rounded-[8px] border px-3 py-2.5 text-left transition-all cursor-pointer',
                                active
                                  ? 'border-[#1B897E] bg-[#1B897E]/15 text-white'
                                  : 'border-white/[0.08] bg-[#0D1210] text-[#9BA3B0] hover:border-white/[0.2] hover:text-white'
                              )}
                            >
                              <div className="text-[11px] font-medium">{size}</div>
                              <div className="font-mono-num text-sm font-bold text-white mt-0.5">
                                {formatINR(price)}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Primary Action Row */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <BookButton
                      label="Book via WhatsApp"
                      itemName={service.name}
                      vehicleSize={selectedSize}
                      size="lg"
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" size="lg" onClick={openCallModal}>
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Call Now</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Quick Studio Assurance Note */}
              {service.requiresInspection && (
                <div className="flex items-center justify-between rounded-[10px] border border-white/[0.08] bg-[#121716] px-4 py-3 text-xs text-[#9BA3B0]">
                  <span>Prefer speaking directly with a specialist?</span>
                  <button
                    type="button"
                    onClick={openCallModal}
                    className="font-semibold text-white hover:text-[#1B897E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Call Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Breakdown: What's Included, Process, Benefits, Conditions */}
      <section className="py-12 lg:py-16 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
          {/* What's Included + Benefits */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 surface-gloss rounded-[12px] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">What’s Included</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {service.included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#D1D5DB]">
                    <Check className="h-4 w-4 text-[#1B897E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="surface-gloss rounded-[12px] p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#EDB635]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-white">Key Benefits</h2>
                </div>
                <ul className="space-y-2.5">
                  {service.benefits.map((benefit) => (
                    <li key={benefit} className="text-sm text-[#D1D5DB] leading-relaxed flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#EDB635] shrink-0" aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="surface-gloss rounded-[12px] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#9BA3B0]">
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-white">
                    Conditions & Studio Notes
                  </h2>
                </div>
                <ul className="space-y-2">
                  {service.conditions.map((cond) => (
                    <li key={cond} className="text-xs text-[#9BA3B0] leading-relaxed">
                      • {cond}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Studio Process Timeline */}
          <div className="surface-gloss rounded-[12px] p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#8CB7AE]">Step-by-Step Bay Protocol</div>
              <h2 className="font-display text-xl font-bold text-white">Our Detailing Process</h2>
            </div>

            <Steps
              orientation="horizontal"
              current={service.process.length}
              responsive
              items={service.process.map((step) => ({
                title: <span className="text-[#F2F4F7]">{step.title}</span>,
                content: <span className="text-xs text-[#9BA3B0]">{step.description}</span>,
              }))}
            />
          </div>

          {/* Service FAQs */}
          {service.faqs.length > 0 && (
            <div className="max-w-3xl space-y-4">
              <h2 className="font-display text-xl font-bold text-white">
                Common Questions About {service.name}
              </h2>
              <div className="surface-gloss rounded-[12px] px-6">
                <Accordion type="single" collapsible defaultValue="faq-0">
                  {service.faqs.map((faq, idx) => (
                    <AccordionItem key={faq.question} value={`faq-${idx}`}>
                      <AccordionTrigger>{faq.question}</AccordionTrigger>
                      <AccordionContent>{faq.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Services */}
      {relatedServices.length > 0 && (
        <section className="py-14 bg-[#0D1210]">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-white">Related Services</h2>
              <Link
                to="/services"
                className="text-sm font-semibold text-[#1B897E] hover:text-white transition-colors"
              >
                View all services
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedServices.map((rel, idx) => (
                <ServiceCard key={rel.id} service={rel} selectedSize={selectedSize} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Image Inspect Modal */}
      <Modal
        open={zoomOpen}
        onCancel={() => setZoomOpen(false)}
        footer={null}
        width={900}
        centered
        title={<span className="text-[#F2F4F7] font-display">{service.name}</span>}
      >
        <div className="overflow-hidden rounded-[8px] bg-[#0B0D10]">
          <SafeImage
            src={activeImage}
            alt={service.name}
            className="w-full max-h-[70vh] object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
