import React from 'react';
import { Link } from 'react-router-dom';
import studioData from '@/src/data/studio.json';
import { useSeo } from '@/src/hooks/useSeo';

export function TermsPage() {
  useSeo({
    title: 'Terms & Conditions | CARSBERG – The Car Detailing Studio',
    description:
      'Service terms, inspection estimates, ceramic/PPF warranty conditions, and studio handover policies for CARSBERG Srirampura, Mysuru.',
  });

  return (
    <div className="bg-[#0B0D10] py-14 lg:py-20">
      <article className="mx-auto max-w-[820px] px-4 sm:px-6 space-y-8">
        <header className="space-y-3 border-b border-white/[0.08] pb-8">
          <div className="text-xs font-mono-num text-[#9BA3B0]">Last updated: 27 Nov 2026</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Terms & Conditions
          </h1>
          <p className="text-sm text-[#9BA3B0] leading-relaxed">
            These terms govern car detailing services, studio appointments, and product enquiries at
            CARSBERG – The Car Detailing Studio, Srirampura, Mysuru.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">
            1. Pricing & Vehicle Inspection
          </h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            Published prices are structured by vehicle body category (Hatchback, Sedan, SUV, Luxury)
            and reflect standard paint and cabin condition. Severe tar, concrete fallout, pet hair,
            or repainted panels may require adjustments confirmed with you in writing before work
            begins. Inspection-based services such as PPF and Heavy Paint Restoration are quoted
            only after physical vehicle assessment.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">
            2. Appointments & Turnaround Timings
          </h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            Estimated durations are provided in good faith to protect paint curing and quality
            checks. Multi-day Ceramic Coating and PPF bookings require overnight indoor curing at
            our monitored Carsberg studio.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">
            3. Ceramic Coating & PPF Warranties
          </h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            Studio warranties cover premature coating failure or film yellowing/peeling under normal
            road use, subject to recommended pH-neutral washing and annual studio maintenance
            inspections. Accident damage, repainted panel lift, or abrasive chemical washes are
            excluded.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">4. Personal Belongings</h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            Customers are kindly requested to remove cash, jewellery, sunglasses, and personal
            electronics prior to vehicle drop-off. While our facility is 24/7 CCTV monitored,
            CARSBERG cannot assume liability for undeclared personal items left inside cabins.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">5. Governing Jurisdiction</h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            All services rendered at {studioData.contact.addressLine1},{' '}
            {studioData.contact.addressLine2} are governed by the laws of India, with jurisdiction
            in Mysuru, Karnataka.
          </p>
        </section>

        <div className="pt-6 border-t border-white/[0.08] text-xs text-[#9BA3B0]">
          See also:{' '}
          <Link to="/privacy-policy" className="text-white underline hover:text-[#1B897E]">
            Privacy Policy
          </Link>
        </div>
      </article>
    </div>
  );
}
