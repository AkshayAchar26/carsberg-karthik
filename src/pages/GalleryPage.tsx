import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from 'antd';
import { ArrowRight, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import galleryRaw from '@/src/data/gallery.json';
import type { BeforeAfterItem, GalleryItem, ServiceCategory } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useMockData } from '@/src/hooks/useMockData';
import { DataStateView } from '@/src/components/shared/DataStateView';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { BeforeAfterSlider } from '@/src/components/shared/BeforeAfterSlider';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

const CATEGORIES: ('All' | ServiceCategory)[] = [
  'All',
  'Ceramic Coating',
  'Paint Protection',
  'Exterior Detailing',
  'Interior Detailing',
  'Car Wash',
  'Maintenance',
];

const beforeAfterItems = galleryRaw.beforeAfter as BeforeAfterItem[];

export function GalleryPage() {
  useSeo({
    title: 'Studio Work Gallery & Before/After | CARSBERG Mysuru',
    description:
      'Inspect real ceramic coating, TPU PPF, paint correction, and interior detailing finishes completed at CARSBERG – The Car Detailing Studio in Srirampura, Mysuru.',
  });

  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const { data: galleryItems, status, errorMessage, retry } = useMockData<GalleryItem>(
    galleryRaw.items as GalleryItem[]
  );

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return galleryItems;
    return galleryItems.filter((item) => item.category === selectedCategory);
  }, [galleryItems, selectedCategory]);

  const activeLightboxItem = lightboxIdx !== null ? filteredItems[lightboxIdx] : null;

  const handlePrev = useCallback(() => {
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const handleNext = useCallback(() => {
    setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, handlePrev, handleNext]);

  return (
    <div className="bg-[#0B0D10]">
      {/* Page Banner */}
      <section className="border-b border-white/[0.08] bg-gradient-to-b from-[#101715] to-[#0B0D10] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#8CB7AE]">Real Studio Finishes</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Detailing Gallery & Transformations
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-2xl leading-relaxed">
            Browse completed finishes across our treatment categories. Click any photograph to open
            the high-resolution lightbox, or drag the before-and-after sliders below.
          </p>
        </div>
      </section>

      {/* Masonry Gallery Section */}
      <section className="py-12 lg:py-16 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          {/* Category Filter Tabs */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1.5"
            role="tablist"
            aria-label="Filter gallery by category"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIdx(null);
                  }}
                  className={cn(
                    'relative px-4 py-2 text-sm font-medium rounded-[8px] whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                    active
                      ? 'text-white'
                      : 'text-[#9BA3B0] hover:text-white bg-[#121716] border border-white/[0.08]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-filter-active"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-[8px] bg-[#1B897E]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <DataStateView
            status={status}
            isEmpty={status === 'populated' && filteredItems.length === 0}
            errorMessage={errorMessage}
            onRetry={retry}
            onResetFilters={() => setSelectedCategory('All')}
            emptyTitle="No gallery photos in this category"
            skeletonCount={6}
          >
            {/* Responsive CSS Columns Masonry Grid */}
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, idx) => (
                  <motion.figure
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: STUDIO_EASE }}
                    className="break-inside-avoid surface-gloss overflow-hidden rounded-[12px] group"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="relative block w-full overflow-hidden text-left cursor-pointer"
                      aria-label={`Open lightbox for ${item.name}`}
                    >
                      <div
                        className={cn(
                          'w-full overflow-hidden bg-[#0D1210]',
                          item.aspect === 'portrait'
                            ? 'aspect-[4/5]'
                            : item.aspect === 'square'
                              ? 'aspect-square'
                              : 'aspect-[16/10]'
                        )}
                      >
                        <SafeImage
                          src={item.images[0]}
                          alt={`${item.vehicle} — ${item.name}`}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4">
                        <span className="text-xs font-medium text-white">Inspect Finish</span>
                        <Expand className="h-4 w-4 text-white" aria-hidden="true" />
                      </div>
                    </button>

                    <figcaption className="p-4 space-y-1.5">
                      <div className="text-xs text-[#9BA3B0]">
                        <span className="text-[#8CB7AE] font-medium">{item.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.vehicle}</span>
                      </div>
                      <div className="font-display text-sm font-bold text-white leading-snug">
                        {item.name}
                      </div>
                      <p className="text-xs text-[#9BA3B0] leading-relaxed">
                        {item.shortDescription}
                      </p>
                    </figcaption>
                  </motion.figure>
                ))}
              </AnimatePresence>
            </div>
          </DataStateView>
        </div>
      </section>

      {/* Dedicated Before / After Section */}
      <section className="py-14 lg:py-20 bg-[#0D1210]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-[#8CB7AE]">Interactive Comparison</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Before & After Detailing Showcase
            </h2>
            <p className="text-sm text-[#9BA3B0]">
              Slide left or right—or use your keyboard arrow keys—to inspect paint defect correction
              and interior restoration under studio inspection light.
            </p>
          </div>

          <BeforeAfterSlider items={beforeAfterItems} />
        </div>
      </section>

      {/* Lightbox Modal */}
      <Modal
        open={Boolean(activeLightboxItem)}
        onCancel={() => setLightboxIdx(null)}
        footer={null}
        width={920}
        centered
        destroyOnHidden
        title={
          activeLightboxItem ? (
            <div>
              <div className="text-xs text-[#8CB7AE]">
                {activeLightboxItem.category} · {activeLightboxItem.vehicle}
              </div>
              <div className="font-display text-base sm:text-lg font-bold text-white mt-0.5">
                {activeLightboxItem.name}
              </div>
            </div>
          ) : null
        }
      >
        {activeLightboxItem && (
          <div className="space-y-4 pt-1">
            <div className="relative overflow-hidden rounded-[10px] bg-[#0B0D10] border border-white/[0.08]">
              <SafeImage
                src={activeLightboxItem.images[0]}
                alt={activeLightboxItem.name}
                className="w-full max-h-[62vh] object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous gallery photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/75 border border-white/15 text-white hover:bg-[#1B897E] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next gallery photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/75 border border-white/15 text-white hover:bg-[#1B897E] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <p className="text-sm text-[#D1D5DB] leading-relaxed max-w-xl">
                {activeLightboxItem.description}
              </p>
              <Button asChild variant="default" size="sm" className="shrink-0">
                <Link to={`/services/${activeLightboxItem.serviceSlug}`}>
                  <span>View Service</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
