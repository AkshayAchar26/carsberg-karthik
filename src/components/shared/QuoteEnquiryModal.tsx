import React, { useEffect, useState } from 'react';
import { DatePicker, Modal, message } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useQuoteModal } from '@/src/context/QuoteModalContext';
import { Input, Textarea } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { BookButton } from '@/src/components/shared/BookButton';
import { isValidIndianMobile } from '@/src/lib/format';
import servicesRaw from '@/src/data/services.json';
import type { ServiceItem } from '@/src/types/carsberg';

const services = servicesRaw as ServiceItem[];

export function QuoteEnquiryModal() {
  const { state, closeQuoteModal } = useQuoteModal();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [carModel, setCarModel] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [preferredDate, setPreferredDate] = useState<Dayjs | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (state.open) {
      setServiceName(state.serviceName || 'Full-Body Self-Healing TPU PPF');
      setSubmittedRef(null);
      setFormError(null);
    }
  }, [state.open, state.serviceName]);

  const handleResetAndClose = () => {
    setSubmittedRef(null);
    setFormError(null);
    closeQuoteModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (carModel.trim().length < 2) {
      setFormError('Please enter your car make and model (e.g. Mahindra XUV700).');
      return;
    }

    setSubmitting(true);

    // TODO: connect API — replace simulated quote submission with POST /api/enquiries
    window.setTimeout(() => {
      setSubmitting(false);
      const refId = `CB-QT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      setSubmittedRef(refId);
      message.success('Inspection quote request received!');
    }, 650);
  };

  return (
    <Modal
      open={state.open}
      onCancel={handleResetAndClose}
      footer={null}
      width={560}
      centered
      destroyOnHidden
      title={
        <div>
          <div className="text-xs font-medium text-[#EDB635]">Free 10-Minute Studio Inspection</div>
          <div className="font-display text-lg font-bold text-[#F2F4F7] mt-0.5">
            Request a Custom Quote
          </div>
        </div>
      }
    >
      {submittedRef ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1D6E45]/20 text-[#8CB7AE]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-bold text-white">Quote Request Logged</h3>
            <p className="text-sm text-[#9BA3B0]">
              Reference <span className="font-mono-num text-white font-semibold">{submittedRef}</span>
            </p>
            <p className="text-sm text-[#9BA3B0] max-w-md mx-auto leading-relaxed">
              Our Carsberg studio lead will call you on{' '}
              <span className="font-mono-num text-[#F2F4F7]">+91 {mobile}</span> to confirm your
              physical inspection slot for <span className="text-[#F2F4F7]">{carModel}</span>.
            </p>
          </div>
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
            <BookButton
              label="Fast-Track on WhatsApp"
              customMessage={`Hi CARSBERG Mysuru! I just submitted Quote Request ${submittedRef} for ${serviceName} on my ${carModel}.`}
              variant="default"
            />
            <Button variant="outline" onClick={handleResetAndClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 pt-1" noValidate>
          <p className="text-sm text-[#9BA3B0] leading-relaxed">
            Inspection-based treatments depend on panel geometry, paint depth, and film choice. Share
            your car details and we will confirm a free walkaround slot at Srirampura, Mysuru.
          </p>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[8px] border border-[#DC2626]/40 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs text-[#FCA5A5]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="quote-name" className="block text-xs font-medium text-[#D1D5DB]">
                Full Name <span className="text-[#1B897E]">*</span>
              </label>
              <Input
                id="quote-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Arjun Deshpande"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quote-mobile" className="block text-xs font-medium text-[#D1D5DB]">
                Mobile Number <span className="text-[#1B897E]">*</span>
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-[8px] border border-r-0 border-white/[0.14] bg-[#161A21] text-xs font-mono-num text-[#9BA3B0]">
                  +91
                </span>
                <Input
                  id="quote-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="79966 60878"
                  className="rounded-l-none font-mono-num"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="quote-car" className="block text-xs font-medium text-[#D1D5DB]">
                Car Make & Model <span className="text-[#1B897E]">*</span>
              </label>
              <Input
                id="quote-car"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="e.g. Toyota Fortuner / BMW 330i"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quote-date" className="block text-xs font-medium text-[#D1D5DB]">
                Preferred Inspection Date
              </label>
              <DatePicker
                id="quote-date"
                className="w-full h-11"
                format="DD MMM YYYY"
                value={preferredDate}
                onChange={(val) => setPreferredDate(val)}
                disabledDate={(current) => Boolean(current && current < dayjs().startOf('day'))}
                placeholder="DD MMM YYYY"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="quote-service" className="block text-xs font-medium text-[#D1D5DB]">
              Service Interested In
            </label>
            <select
              id="quote-service"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="flex h-11 w-full rounded-[8px] border border-white/[0.14] bg-[#101318] px-3.5 text-sm text-[#F2F4F7] focus-visible:outline-none focus-visible:border-[#1B897E]"
            >
              {services.map((srv) => (
                <option key={srv.id} value={srv.name} className="bg-[#121716] text-white">
                  {srv.name} {srv.requiresInspection ? '(Inspection Required)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="quote-notes" className="block text-xs font-medium text-[#D1D5DB]">
              Notes on Paint / Finish (Optional)
            </label>
            <Textarea
              id="quote-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="New delivery, matte vs gloss PPF preference, or any repainted panels..."
              className="min-h-[84px]"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
            <Button type="button" variant="ghost" onClick={handleResetAndClose}>
              Cancel
            </Button>
            <Button type="submit" variant="default" loading={submitting} className="w-full sm:w-auto">
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Quote Request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
