import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import faqsRaw from '@/src/data/faqs.json';
import type { FaqItem, FaqTopic } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { useMockData } from '@/src/hooks/useMockData';
import { DataStateView } from '@/src/components/shared/DataStateView';
import { BookButton } from '@/src/components/shared/BookButton';
import { Input } from '@/src/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/src/components/ui/accordion';
import { cn } from '@/src/lib/utils';

const FAQ_TOPICS: ('All' | FaqTopic)[] = [
  'All',
  'Services',
  'Pricing',
  'Timing',
  'Payment',
  'Care After Detailing',
];

export function FaqPage() {
  useSeo({
    title: 'Frequently Asked Questions | CARSBERG Mysuru',
    description:
      'Answers on ceramic coating, PPF, vehicle size pricing, appointment timings, payment options, and aftercare from CARSBERG – The Car Detailing Studio, Mysuru.',
  });

  const [selectedTopic, setSelectedTopic] = useState<'All' | FaqTopic>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: faqs, status, errorMessage, retry } = useMockData<FaqItem>(
    faqsRaw as FaqItem[],
    120
  );

  const filteredFaqs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return faqs.filter((item) => {
      const matchesTopic = selectedTopic === 'All' || item.topic === selectedTopic;
      if (!matchesTopic) return false;
      if (!query) return true;
      return (
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query) ||
        item.topic.toLowerCase().includes(query)
      );
    });
  }, [faqs, selectedTopic, searchQuery]);

  return (
    <div className="bg-[#0B0D10]">
      <section className="border-b border-white/[0.08] bg-gradient-to-b from-[#101715] to-[#0B0D10] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#8CB7AE]">Studio Help Desk</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-2xl leading-relaxed">
            Straightforward answers about our detailing treatments, inspection quotes, studio
            timings, and post-coating care in Mysuru.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 space-y-8">
          {/* Topic Filter Tabs + Search */}
          <div className="space-y-4">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1.5"
              role="tablist"
              aria-label="Filter FAQs by topic"
            >
              {FAQ_TOPICS.map((topic) => {
                const active = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTopic(topic)}
                    className={cn(
                      'relative px-4 py-2 text-sm font-medium rounded-[8px] whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                      active
                        ? 'text-white'
                        : 'text-[#9BA3B0] hover:text-white bg-[#121716] border border-white/[0.08]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="faq-topic-active"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-[8px] bg-[#1B897E]"
                      />
                    )}
                    <span className="relative z-10">{topic}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9BA3B0]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ceramic warranty, wash timing, PPF..."
                aria-label="Search FAQs"
                className="pl-10 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear FAQ search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9BA3B0] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <DataStateView
            status={status}
            isEmpty={status === 'populated' && filteredFaqs.length === 0}
            errorMessage={errorMessage}
            onRetry={retry}
            onResetFilters={() => {
              setSelectedTopic('All');
              setSearchQuery('');
            }}
            emptyTitle="No matching questions found"
            emptyDescription="Try another keyword or reach out directly to our studio on WhatsApp."
            skeletonCount={3}
            gridClassName="space-y-4"
          >
            <div className="surface-gloss rounded-[12px] px-6 sm:px-8">
              <Accordion type="single" collapsible defaultValue={filteredFaqs[0]?.id}>
                {filteredFaqs.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id}>
                    <AccordionTrigger>
                      <div className="space-y-1 pr-2">
                        <div className="text-[11px] font-medium text-[#8CB7AE]">{faq.topic}</div>
                        <div className="text-sm sm:text-base font-semibold text-[#F2F4F7]">
                          {faq.question}
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-[#9BA3B0]">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </DataStateView>

          <div className="surface-gloss rounded-[12px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-white">Still have a question?</h2>
              <p className="text-sm text-[#9BA3B0]">
                Message our Carsberg studio lead directly on WhatsApp for quick advice.
              </p>
            </div>
            <BookButton
              label="Ask on WhatsApp"
              customMessage="Hi CARSBERG Mysuru! I have a question about car detailing that wasn't listed on your FAQ page."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
