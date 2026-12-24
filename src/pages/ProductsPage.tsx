import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import productsRaw from '@/src/data/products.json';
import type { ProductCategory, ProductItem } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useMockData } from '@/src/hooks/useMockData';
import { DataStateView } from '@/src/components/shared/DataStateView';
import { ProductCard } from '@/src/components/shared/ProductCard';
import { ProductDetailModal } from '@/src/components/shared/ProductDetailModal';
import { BookButton } from '@/src/components/shared/BookButton';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

const PRODUCT_CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Microfiber & Tools',
  'Wash & Foam',
];

export function ProductsPage() {
  useSeo({
    title: 'Car-Care Products Showcase | CARSBERG Mysuru',
    description:
      'Shop Fabvé 3-cloth microfiber kit and Clarvé windshield fluid at CARSBERG – The Car Detailing Studio, Srirampura, Mysuru.',
  });

  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectProduct, setInspectProduct] = useState<ProductItem | null>(null);

  const { data: allProducts, status, errorMessage, retry } = useMockData<ProductItem>(
    productsRaw as ProductItem[]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allProducts.filter((product) => {
      if (!product.isActive) return false;
      const matchesCat = selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }, [allProducts, selectedCategory, searchQuery]);

  const handleReset = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="bg-[#0B0D10]">
      {/* Page Banner */}
      <section className="border-b border-white/[0.08] bg-gradient-to-b from-[#101715] to-[#0B0D10] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#8CB7AE]">
            Studio Counter Showcase · Pickup in Srirampura, Mysuru
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Car-Care Products
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-2xl leading-relaxed">
            Selected car-care essentials available at our Carsberg studio counter—designed to keep
            paintwork, glass, and interiors clean between studio visits. Enquire via WhatsApp to
            reserve items for pickup.
          </p>
        </div>
      </section>

      {/* Filter Bar & Product Grid */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category Filter Tabs */}
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1.5"
              role="tablist"
              aria-label="Filter products by category"
            >
              {PRODUCT_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      'relative px-4 py-2 text-sm font-medium rounded-[8px] whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                      active
                        ? 'text-white'
                        : 'text-[#9BA3B0] hover:text-white bg-[#121716] border border-white/[0.08]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="products-category-active"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-[8px] bg-[#1B897E]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:max-w-xs shrink-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9BA3B0]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Fabvé, Clarvé..."
                aria-label="Search car-care products"
                className="pl-10 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear product search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9BA3B0] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <DataStateView
            status={status}
            isEmpty={status === 'populated' && filteredProducts.length === 0}
            errorMessage={errorMessage}
            onRetry={retry}
            onResetFilters={handleReset}
            emptyTitle="No matching car-care products"
            emptyDescription="Try another search term or view all product categories."
            skeletonCount={2}
            gridClassName="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl"
          >
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onInspect={setInspectProduct}
                    index={idx}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </DataStateView>
        </div>
      </section>

      {/* Bottom Assistance Band */}
      <section className="py-12 border-t border-white/[0.08] bg-[#0D1210]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white">
              Need car-care essentials packed for pickup?
            </h2>
            <p className="text-sm text-[#9BA3B0]">
              Message our studio counter on WhatsApp to reserve Fabvé or Clarvé at Srirampura.
            </p>
          </div>
          <BookButton
            label="Ask Our Studio Counter"
            customMessage="Hi CARSBERG Mysuru! I'd like to enquire about Fabvé and Clarvé availability for pickup."
            size="md"
          />
        </div>
      </section>

      <ProductDetailModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
      />
    </div>
  );
}
