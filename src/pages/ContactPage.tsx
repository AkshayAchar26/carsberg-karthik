import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DatePicker, message } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Navigation,
  CheckCircle2,
  AlertCircle,
  Send,
  Instagram,
  Star,
} from 'lucide-react';
import studioData from '@/src/data/studio.json';
import servicesRaw from '@/src/data/services.json';
import type { ServiceItem } from '@/src/types/carsberg';
import { useSeo } from '@/src/hooks/useSeo';
import { Input, Textarea } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { BookButton } from '@/src/components/shared/BookButton';
import { buildWhatsAppUrl, isValidIndianMobile } from '@/src/lib/format';

const services = servicesRaw as ServiceItem[];

interface FormState {
  name: string;
  mobile: string;
  email: string;
  carModel: string;
  service: string;
  preferredDate: Dayjs | null;
  messageText: string;
  consent: boolean;
}

const INITIAL_FORM: FormState = {
  name: '',
  mobile: '',
  email: '',
  carModel: '',
  service: services[0]?.name || 'Signature Snow-Foam Wash',
  preferredDate: null,
  messageText: '',
  consent: true,
};

export function ContactPage() {
  useSeo({
    title: 'Contact & Visit Studio | CARSBERG Srirampura, Mysuru',
    description:
      'Call, WhatsApp, email, or submit an enquiry to CARSBERG – The Car Detailing Studio in Sriramapura, Extension, Mysuru. View directions and studio hours.',
  });

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [referenceId, setReferenceId] = useState<string>('');
  const [submissionError, setSubmissionError] = useState<string>('');

  const whatsappUrl = buildWhatsAppUrl(
    'Hi CARSBERG Mysuru! I would like to connect with your studio desk.'
  );

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter your full name.';
    }
    if (!isValidIndianMobile(form.mobile)) {
      errors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.carModel.trim().length < 2) {
      errors.carModel = 'Enter your car make & model (e.g. Hyundai Creta, BMW 330i).';
    }
    if (form.messageText.trim().length < 6) {
      errors.messageText = 'Share a brief note about what your vehicle needs.';
    }
    if (!form.consent) {
      errors.consent = 'Please confirm permission for CARSBERG to contact you about your enquiry.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError('');

    if (!validate()) {
      return;
    }

    setSubmitState('submitting');

    // TODO: connect API — replace simulated enquiry submission with POST /api/contact-enquiries
    window.setTimeout(() => {
      // Allow realistic error-state verification if email contains "fail@"
      if (form.email.toLowerCase().startsWith('fail@')) {
        setSubmitState('error');
        setSubmissionError(
          'We could not reach the studio desk right now. Please try submitting again or tap WhatsApp for an instant reply.'
        );
        return;
      }

      const ref = `CB-ENQ-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      setReferenceId(ref);
      setSubmitState('success');
      message.success('Enquiry sent to CARSBERG Mysuru!');
    }, 650);
  };

  return (
    <div className="bg-[#0B0D10]">
      {/* Page Banner */}
      <section className="border-b border-white/[0.08] bg-gradient-to-b from-[#101715] to-[#0B0D10] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#8CB7AE]">One-Tap Studio Access</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Contact CARSBERG Mysuru
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-2xl leading-relaxed">
            Reach our Srirampura detailing bay by phone, WhatsApp, or email—or send an enquiry below
            and we will respond within 30 minutes during studio hours.
          </p>
        </div>
      </section>

      {/* 4 One-Tap Contact Cards */}
      <section className="py-10 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="surface-gloss rounded-[12px] p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-[#1B897E]" aria-hidden="true" />
              <div className="font-display text-sm font-bold text-white">Call Studio</div>
            </div>
            <div className="space-y-1.5">
              {studioData.contact.phoneContacts.map((contact) => (
                <a
                  key={contact.href}
                  href={contact.href}
                  className="block rounded-[8px] border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 hover:border-[#1B897E]/60 hover:bg-[#1B897E]/10 transition-colors"
                >
                  <div className="font-mono-num text-xs font-semibold text-white">
                    {contact.display}
                  </div>
                  <div className="text-[11px] text-[#9BA3B0]">{contact.name}</div>
                </a>
              ))}
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-gloss rounded-[12px] p-5 space-y-2.5 hover:border-[#1B897E]/60 transition-colors group"
          >
            <MessageCircle className="h-5 w-5 text-[#C9E5D9]" aria-hidden="true" />
            <div className="font-display text-sm font-bold text-white">WhatsApp Desk</div>
            <div className="font-mono-num text-sm text-[#D1D5DB] group-hover:text-white">
              {studioData.contact.phoneDisplay}
            </div>
            <div className="text-xs text-[#9BA3B0]">Share car photos & book slots</div>
          </a>

          <a
            href={`mailto:${studioData.contact.email}`}
            className="surface-gloss rounded-[12px] p-5 space-y-2.5 hover:border-[#EDB635]/60 transition-colors group"
          >
            <Mail className="h-5 w-5 text-[#EDB635]" aria-hidden="true" />
            <div className="font-display text-sm font-bold text-white">Email Us</div>
            <div className="text-sm text-[#D1D5DB] group-hover:text-white truncate">
              {studioData.contact.email}
            </div>
            <div className="text-xs text-[#9BA3B0]">Quotes, fleets & partnerships</div>
          </a>

          <a
            href={studioData.contact.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-gloss rounded-[12px] p-5 space-y-2.5 hover:border-white/30 transition-colors group"
          >
            <MapPin className="h-5 w-5 text-[#1B897E]" aria-hidden="true" />
            <div className="font-display text-sm font-bold text-white">Visit Srirampura</div>
            <div className="text-sm text-[#D1D5DB] group-hover:text-white">
              Sriramapura, Extension, Mysuru
            </div>
            <div className="text-xs text-[#9BA3B0]">Open in Google Maps</div>
          </a>
        </div>
      </section>

      {/* Main Split: Enquiry Form + Map & Business Hours */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Enquiry Form */}
          <div className="lg:col-span-7 surface-gloss rounded-[12px] p-6 sm:p-8">
            {submitState === 'success' ? (
              <div className="py-8 text-center space-y-5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1B897E]/20 text-[#C9E5D9]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Enquiry Submitted Successfully
                  </h2>
                  <p className="text-sm text-[#9BA3B0]">
                    Reference ID:{' '}
                    <span className="font-mono-num text-white font-semibold">{referenceId}</span>
                  </p>
                  <p className="text-sm text-[#D1D5DB] max-w-md mx-auto leading-relaxed">
                    Thank you, {form.name}. Our Mysuru studio team has received your enquiry for{' '}
                    <span className="text-white font-medium">{form.service}</span> ({form.carModel})
                    and will reach out on{' '}
                    <span className="font-mono-num text-white">+91 {form.mobile}</span>.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <BookButton
                    label="Continue on WhatsApp"
                    customMessage={`Hi CARSBERG Mysuru! I submitted enquiry ${referenceId} for ${form.service} on my ${form.carModel}.`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setForm(INITIAL_FORM);
                      setSubmitState('idle');
                    }}
                  >
                    Send Another Enquiry
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="space-y-1">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Send an Enquiry
                  </h2>
                  <p className="text-sm text-[#9BA3B0]">
                    Tell us about your car and preferred date—no prepayment needed.
                  </p>
                </div>

                {submitState === 'error' && submissionError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-[8px] border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 text-sm text-[#FCA5A5]"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-2">
                      <p>{submissionError}</p>
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        className="border-[#DC2626]/50 text-white"
                      >
                        Retry Submission
                      </Button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#D1D5DB]">
                      Full Name <span className="text-[#1B897E]">*</span>
                    </label>
                    <Input
                      id="contact-name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Siddharth Urs"
                      aria-invalid={Boolean(fieldErrors.name)}
                    />
                    {fieldErrors.name && (
                      <p className="text-xs text-[#F87171]">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-mobile" className="block text-xs font-medium text-[#D1D5DB]">
                      Mobile Number <span className="text-[#1B897E]">*</span>
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-[8px] border border-r-0 border-white/[0.14] bg-[#121716] text-xs font-mono-num text-[#9BA3B0]">
                        +91
                      </span>
                      <Input
                        id="contact-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.mobile}
                        onChange={(e) =>
                          setForm({ ...form, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                        }
                        placeholder="79966 60878"
                        className="rounded-l-none font-mono-num"
                        aria-invalid={Boolean(fieldErrors.mobile)}
                      />
                    </div>
                    {fieldErrors.mobile && (
                      <p className="text-xs text-[#F87171]">{fieldErrors.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block text-xs font-medium text-[#D1D5DB]">
                      Email Address (Optional)
                    </label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-[#F87171]">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-car" className="block text-xs font-medium text-[#D1D5DB]">
                      Car Make & Model <span className="text-[#1B897E]">*</span>
                    </label>
                    <Input
                      id="contact-car"
                      value={form.carModel}
                      onChange={(e) => setForm({ ...form, carModel: e.target.value })}
                      placeholder="e.g. Skoda Slavia / Tata Harrier"
                      aria-invalid={Boolean(fieldErrors.carModel)}
                    />
                    {fieldErrors.carModel && (
                      <p className="text-xs text-[#F87171]">{fieldErrors.carModel}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-service" className="block text-xs font-medium text-[#D1D5DB]">
                      Service Interested In
                    </label>
                    <select
                      id="contact-service"
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="flex h-11 w-full rounded-[8px] border border-white/[0.14] bg-[#0D1210] px-3.5 text-sm text-[#F2F4F7] focus-visible:outline-none focus-visible:border-[#1B897E]"
                    >
                      {services.filter((s) => s.isActive).map((srv) => (
                        <option key={srv.id} value={srv.name} className="bg-[#121716] text-white">
                          {srv.name}
                        </option>
                      ))}
                      <option value="Not sure – Need Recommendation" className="bg-[#121716] text-white">
                        Not sure – Need Recommendation
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-date" className="block text-xs font-medium text-[#D1D5DB]">
                      Preferred Date (Optional)
                    </label>
                    <DatePicker
                      id="contact-date"
                      className="w-full h-11"
                      format="DD MMM YYYY"
                      value={form.preferredDate}
                      onChange={(date) => setForm({ ...form, preferredDate: date })}
                      disabledDate={(current) => Boolean(current && current < dayjs().startOf('day'))}
                      placeholder="DD MMM YYYY"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#D1D5DB]">
                    Message <span className="text-[#1B897E]">*</span>
                  </label>
                  <Textarea
                    id="contact-message"
                    value={form.messageText}
                    onChange={(e) => setForm({ ...form, messageText: e.target.value })}
                    placeholder="Tell us about your car's age, paint condition, or any specific concerns..."
                    aria-invalid={Boolean(fieldErrors.messageText)}
                  />
                  {fieldErrors.messageText && (
                    <p className="text-xs text-[#F87171]">{fieldErrors.messageText}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-start gap-2.5 text-xs text-[#9BA3B0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                      className="mt-0.5 h-4 w-4 rounded accent-[#1B897E]"
                    />
                    <span>
                      I agree to be contacted by CARSBERG via phone or WhatsApp regarding this
                      enquiry, in accordance with the{' '}
                      <Link to="/privacy-policy" className="text-white underline hover:text-[#1B897E]">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {fieldErrors.consent && (
                    <p className="text-xs text-[#F87171]">{fieldErrors.consent}</p>
                  )}
                </div>

                <div className="pt-1">
                  <Button
                    type="submit"
                    variant="default"
                    size="lg"
                    loading={submitState === 'submitting'}
                    className="w-full sm:w-auto"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Submit Enquiry</span>
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Embedded Map, Business Hours Table, Socials */}
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#121716]">
              <iframe
                title="CARSBERG Srirampura Mysuru Embedded Map"
                src={studioData.contact.mapEmbedUrl}
                className="h-[260px] w-full border-0 grayscale contrast-125 opacity-90"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="p-5 space-y-3">
                <div className="text-sm font-semibold text-white">
                  CARSBERG – The Car Detailing Studio
                </div>
                <p className="text-xs text-[#9BA3B0] leading-relaxed">
                  {studioData.contact.addressLine1}
                  <br />
                  {studioData.contact.addressLine2}
                  <br />
                  {studioData.contact.landmark}
                </p>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <a
                    href={studioData.contact.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Get Directions on Google Maps</span>
                  </a>
                </Button>
              </div>
            </div>

            {/* Business Hours Table */}
            <div className="surface-gloss rounded-[12px] p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-white">Business Hours</h3>
              <table className="w-full text-xs">
                <tbody className="divide-y divide-white/[0.06]">
                  {studioData.hours.map((row) => (
                    <tr key={row.days}>
                      <td className="py-2.5 text-[#9BA3B0]">{row.days}</td>
                      <td className="py-2.5 text-right font-mono-num text-[#F2F4F7] font-medium">
                        {row.time}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Social Links */}
            <div className="surface-gloss rounded-[12px] p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-white">Follow Studio Work</h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <a
                  href={studioData.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-[8px] border border-white/[0.08] bg-[#0D1210] px-3 py-2.5 text-[#D1D5DB] hover:border-[#1B897E] hover:text-white transition-colors"
                >
                  <Instagram className="h-4 w-4 text-[#1B897E]" aria-hidden="true" />
                  <span>{studioData.socials.instagramHandle || 'Instagram'}</span>
                </a>
                <a
                  href={studioData.socials.googleReviews}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-[8px] border border-[#EDB635]/25 bg-[#0D1210] px-3 py-2.5 text-[#EDB635] hover:border-[#EDB635] transition-colors"
                >
                  <Star className="h-4 w-4 fill-[#EDB635]" aria-hidden="true" />
                  <span>Google Reviews</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
