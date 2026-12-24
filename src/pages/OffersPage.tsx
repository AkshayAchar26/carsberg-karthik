import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from 'antd';
import { ArrowRight, Calendar, Check, FileText, Sparkles, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import offersRaw from '@/src/data/offers.json';
import type { OfferItem } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useMockData } from '@/src/hooks/useMockData';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { BookButton } from '@/src/components/shared/BookButton';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';
import { formatINR, formatIndianDate } from '@/src/lib/format';

export function OffersPage() {
  useSeo({
    title: 'Car Detailing Offers & Combos | CARSBERG Mysuru',
    description:
      'Enquire about seasonal detailing packages and multi-service combinations at CARSBERG – The Car Detailing Studio, Srirampura, Mysuru.',
  });

  const [termsOffer, setTermsOffer] = useState<OfferItem | null>(null);

  const { data: offers, status, errorMessage, retry } = useMockData<OfferItem>(
    offersRaw as OfferItem[]
  );

  return (
    <div className="bg-[#0B0D10]">
      {/* Page Banner */}
      <section className="border-b border-white/[0.08] bg-gradient-to-b from-[#101715] via-[#0D1210] to-[#0B0D10] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#EDB635]">
            Seasonal Packages & Multi-Service Combos
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Current Studio Offers
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-2xl leading-relaxed">
            Looking to combine paint correction, ceramic protection, PPF, or cabin restoration?
            Speak directly with our Carsberg studio team for honest inspection-led package quotes.
          </p>
        </div>
      </section>

      {/* Offers Grid or Clean Consultation Empty State */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          {status === 'error' ? (
            <div className="surface-gloss rounded-[12px] p-8 text-center space-y-4">
              <p className="text-sm text-[#9BA3B0]">{errorMessage}</p>
              <Button variant="outline" onClick={retry}>
                Retry
              </Button>
            </div>
          ) : status === 'populated' && offers.length === 0 ? (
            <div className="surface-gloss rounded-[14px] p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1B897E]/15 border border-[#1B897E]/30 text-[#8CB7AE]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-white">
                  No seasonal promo codes active right now
                </h2>
                <p className="text-sm text-[#9BA3B0] leading-relaxed">
                  Drop by our Srirampura studio or message us on WhatsApp for tailored multi-service
                  package pricing after a quick vehicle inspection.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <BookButton
                  label="Ask on WhatsApp"
                  customMessage="Hi CARSBERG Mysuru! I'd like to enquire about custom multi-service combo pricing for my vehicle."
                  size="md"
                />
                <Button asChild variant="outline" size="md">
                  <Link to="/services">
                    <span>Browse All Services</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {offers.map((offer, idx) => (
                <motion.article
                  key={offer.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06, ease: STUDIO_EASE }}
                  className="surface-gloss-gold rounded-[12px] overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#0D1210]">
                    <SafeImage
                      src={offer.images[0]}
                      alt={offer.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121716] via-black/35 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B0D10] bg-[#EDB635] px-3 py-1 rounded-[6px]">
                        {offer.savingsText}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono-num text-[#F2F4F7] bg-black/75 backdrop-blur-sm px-2.5 py-1 rounded-[6px] border border-white/15">
                        <Tag className="h-3 w-3 text-[#EDB635]" aria-hidden="true" />
                        {offer.promoCode}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex flex-1 flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA3B0]">
                        <span className="text-[#EDB635] font-medium">{offer.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          Valid till {formatIndianDate(offer.validUntil)}
                        </span>
                      </div>

                      <h2 className="font-display text-xl font-bold text-white leading-snug">
                        {offer.name}
                      </h2>

                      <p className="text-sm text-[#D1D5DB] leading-relaxed">
                        {offer.description}
                      </p>

                      {offer.priceFrom ? (
                        <div className="pt-1 text-xs text-[#9BA3B0]">
                          Starting from{' '}
                          <span className="font-mono-num text-base font-bold text-white ml-1">
                            {formatINR(offer.priceFrom)}
                          </span>
                        </div>
                      ) : (
                        <div className="pt-1 text-xs font-medium text-[#EDB635]">
                          Discount applied after physical inspection quote
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setTermsOffer(offer)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA3B0] hover:text-white transition-colors cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Offer Terms</span>
                      </button>

                      <BookButton
                        label="Claim via WhatsApp"
                        itemName={`${offer.name} (Code: ${offer.promoCode})`}
                        intent="claim-offer"
                        variant="gold"
                        size="md"
                      />
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Offer Terms Modal */}
      <Modal
        open={Boolean(termsOffer)}
        onCancel={() => setTermsOffer(null)}
        footer={null}
        centered
        title={
          termsOffer ? (
            <div>
              <div className="text-xs text-[#EDB635]">Offer Code: {termsOffer.promoCode}</div>
              <div className="font-display text-base font-bold text-white mt-0.5">
                Terms & Conditions – {termsOffer.name}
              </div>
            </div>
          ) : null
        }
      >
        {termsOffer && (
          <div className="space-y-5 pt-2">
            <div className="text-xs text-[#9BA3B0] font-mono-num">
              Offer valid until {formatIndianDate(termsOffer.validUntil)} at CARSBERG Srirampura, Mysuru.
            </div>
            <ul className="space-y-2.5">
              {termsOffer.terms.map((term) => (
                <li key={term} className="flex items-start gap-2.5 text-sm text-[#D1D5DB]">
                  <Check className="h-4 w-4 text-[#EDB635] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed">{term}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setTermsOffer(null)}>
                Close
              </Button>
              <BookButton
                label="Claim via WhatsApp"
                itemName={`${termsOffer.name} (Code: ${termsOffer.promoCode})`}
                intent="claim-offer"
                variant="gold"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
