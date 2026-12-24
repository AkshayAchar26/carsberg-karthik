import studioData from '@/src/data/studio.json';

/**
 * Format Indian Rupee values consistently (e.g. ₹18,500)
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format date string to Indian DD MMM YYYY format (e.g. 31 Dec 2026)
 */
export function formatIndianDate(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return typeof dateInput === 'string' ? dateInput : '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-IN', { month: 'short' });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Build pre-filled WhatsApp click-to-chat URL per Phase 1 interaction rules
 */
export function buildWhatsAppUrl(message: string): string {
  const phone = studioData.contact.whatsappDigits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Validate 10-digit Indian mobile number (digits only, starts with 6-9)
 */
export function isValidIndianMobile(raw: string): boolean {
  const cleaned = raw.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}
