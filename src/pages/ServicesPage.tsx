import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Segmented } from 'antd';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import servicesRaw from '@/src/data/services.json';
import type { ServiceCategory, ServiceItem, VehicleSize } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useMockData } from '@/src/hooks/useMockData';
import { CarSilhouetteSwitcher } from '@/src/components/cockpit/CarSilhouetteSwitcher';
import { DataStateView } from '@/src/components/shared/DataStateView';
import { ServiceCard } from '@/src/components/shared/ServiceCard';
import { BookButton } from '@/src/components/shared/BookButton';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

const CATEGORIES: ('All' | ServiceCategory)[] = [
  'All',
  'Car Wash',
  'Interior Detailing',
  'Exterior Detailing',
  'Ceramic Coating',
  'Paint Protection',
  'Maintenance',
];

const VEHICLE_SIZES: VehicleSize[] = ['Hatchback', 'Sedan', 'SUV', 'Luxury'];

export function ServicesPage() {
  useSeo({
    title: 'Car Detailing Services & Pricing | CARSBERG Mysuru',
    description:
      'Explore ceramic coating, self-healing PPF, interior restoration, paint correction, and snow-foam car washes at CARSBERG Srirampura, Mysuru with transparent vehicle-size pricing.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as 'All' | ServiceCategory) || 'All';

  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState<VehicleSize>('Sedan');

  const { data: allServices, status, errorMessage, retry } = useMockData<ServiceItem>(
    servicesRaw as ServiceItem[]
  );

  useEffect(() => {
    const paramCat = searchParams.get('category') as 'All' | ServiceCategory | null;
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const handleCategoryChange = (cat: 'All' | ServiceCategory) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allServices.filter((service) => {
      if (!service.isActive) return false;
      const matchesCat = selectedCategory === 'All' || service.category === selectedCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        service.name.toLowerCase().includes(query) ||
        service.shortDescription.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.included.some((inc) => inc.toLowerCase().includes(query))
      );
    });
  }, [allServices, selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    handleCategoryChange('All');
    setSearchQuery('');
  };

  return (
    <div className="bg-[#0B0D10]">
      {/* Page Banner */}
      <section className="relative border-b border-white/[0.08] bg-gradient-to-b from-[#101715] to-[#0B0D10] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#8CB7AE]">
            Carsberg Studio Menu · Transparent INR Pricing
          </div>
          <h1
            className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Car Detailing & Protection Services
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-2xl leading-relaxed">
            Filter by treatment category and drive your vehicle body type into our studio bay below
            to preview transparent INR pricing instantly.
          </p>
        </div>
      </section>

      {/* Filter Toolbar & Service Grid */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          {/* Interactive Animated Drive-In Bay Vehicle Switcher */}
          <CarSilhouetteSwitcher
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
          />

          {/* Interactive Controls Bar */}
          <div className="space-y-5">
            {/* Animated Category Tabs */}
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1.5"
              role="tablist"
              aria-label="Filter services by category"
            >
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleCategoryChange(category)}
                    className={cn(
                      'relative px-4 py-2.5 text-sm font-medium rounded-[8px] whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                      isSelected
                        ? 'text-white'
                        : 'text-[#9BA3B0] hover:text-white bg-[#121716] border border-white/[0.08]'
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="services-category-active"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-[8px] bg-[#1B897E]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            {/* Search + Vehicle Size Quick Switcher */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9BA3B0]"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ceramic, PPF, leather, foam..."
                  aria-label="Search detailing services"
                  className="pl-10 pr-9"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9BA3B0] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-[#9BA3B0]">Pricing for:</span>
                <Segmented
                  value={selectedSize}
                  onChange={(val) => setSelectedSize(val as VehicleSize)}
                  options={VEHICLE_SIZES}
                  aria-label="Select vehicle size"
                />
              </div>
            </div>
          </div>

          {/* Count Summary */}
          {status === 'populated' && (
            <div className="text-xs text-[#9BA3B0] font-mono-num">
              Showing {filteredServices.length} of {allServices.filter((s) => s.isActive).length} services
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </div>
          )}

          {/* 4-State Data Grid */}
          <DataStateView
            status={status}
            isEmpty={status === 'populated' && filteredServices.length === 0}
            errorMessage={errorMessage}
            onRetry={retry}
            onResetFilters={handleResetFilters}
            emptyTitle="No matching detailing services"
            emptyDescription="Try clearing your search keyword or viewing all service categories."
            skeletonCount={6}
          >
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredServices.map((service, idx) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    selectedSize={selectedSize}
                    index={idx}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </DataStateView>
        </div>
      </section>

      {/* Bottom CTA Band */}
      <section className="py-12 border-t border-white/[0.08] bg-[#0D1210]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Not sure what your car needs?
            </h2>
            <p className="text-sm text-[#9BA3B0]">
              Send us a quick photo of your car or tell us its model on WhatsApp—our Mysuru lead
              detailer will recommend the right treatment honestly.
            </p>
          </div>
          <BookButton
            label="Chat with us on WhatsApp"
            customMessage="Hi CARSBERG Mysuru! I'm not sure which detailing package suits my car best. Can you guide me?"
            size="lg"
          />
        </div>
      </section>
    </div>
  );
}
