import React from 'react';
import { Link } from 'react-router-dom';
import studioData from '@/src/data/studio.json';
import { useSeo } from '@/src/hooks/useSeo';

export function PrivacyPolicyPage() {
  useSeo({
    title: 'Privacy Policy | CARSBERG – The Car Detailing Studio',
    description:
      'How CARSBERG – The Car Detailing Studio, Srirampura, Mysuru handles customer enquiry details and contact information.',
  });

  return (
    <div className="bg-[#0B0D10] py-14 lg:py-20">
      <article className="mx-auto max-w-[820px] px-4 sm:px-6 space-y-8">
        <header className="space-y-3 border-b border-white/[0.08] pb-8">
          <div className="text-xs font-mono-num text-[#9BA3B0]">Last updated: 27 Nov 2026</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#9BA3B0] leading-relaxed">
            CARSBERG – The Car Detailing Studio ({studioData.contact.addressLine1},{' '}
            {studioData.contact.addressLine2}) respects your privacy and handles enquiry data
            responsibly.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">1. Information You Share</h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            When you submit an enquiry form, request an inspection quote, or contact us via
            WhatsApp, we collect only the details you voluntarily provide—such as your name, Indian
            mobile number, optional email address, vehicle make/model, and preferred service date.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">2. How We Use Your Details</h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            We use your contact details solely to confirm appointment slots, provide inspection
            estimates, send service updates, and maintain ceramic coating or PPF warranty records.
            We never sell, rent, or trade your mobile number or vehicle records with third-party
            marketers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">
            3. Studio Inspection Photographs
          </h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            During detailing check-in, our technicians document pre-existing scratches and paint
            condition for transparency. Registration plates are always masked or obscured before any
            work is featured in our online gallery or social channels.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">4. Contact & Data Requests</h2>
          <p className="text-sm text-[#D1D5DB] leading-relaxed">
            To update or delete your contact record from our studio enquiry register, email{' '}
            <a
              href={`mailto:${studioData.contact.email}`}
              className="text-[#8CB7AE] hover:underline"
            >
              {studioData.contact.email}
            </a>{' '}
            or call <span className="font-mono-num">{studioData.contact.phoneDisplay}</span>.
          </p>
        </section>

        <div className="pt-6 border-t border-white/[0.08] text-xs text-[#9BA3B0]">
          See also:{' '}
          <Link to="/terms" className="text-white underline hover:text-[#1B897E]">
            Terms & Conditions
          </Link>
        </div>
      </article>
    </div>
  );
}
