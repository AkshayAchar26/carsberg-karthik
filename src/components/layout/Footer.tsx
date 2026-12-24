import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import studioData from '@/src/data/studio.json';
import { buildWhatsAppUrl } from '@/src/lib/format';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'All Services', to: '/services' },
  { label: 'Studio Gallery', to: '/gallery' },
  { label: 'Car-Care Products', to: '/products' },
  { label: 'Current Offers', to: '/offers' },
  { label: 'About CARSBERG', to: '/about' },
  { label: 'Contact & Location', to: '/contact' },
  { label: 'FAQs', to: '/faq' },
];

const SERVICE_CATEGORIES = [
  'Car Wash',
  'Interior Detailing',
  'Exterior Detailing',
  'Ceramic Coating',
  'Paint Protection',
  'Maintenance',
];

export function Footer() {
  const whatsappUrl = buildWhatsAppUrl(
    'Hi CARSBERG Mysuru! I visited your website and would like to know more about your car detailing services.'
  );

  return (
    <footer className="relative bg-[#080A0D] border-t border-white/[0.08] text-[#9BA3B0]">
      {/* Signature Full-Width LED Rear Taillight Lightbar */}
      <div className="relative w-full overflow-hidden" aria-hidden="true">
        <div className="taillight-blade h-[2.5px] w-full" />
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex justify-between pt-2">
          <span className="h-1 w-14 rounded-full bg-[#1B897E]/55" />
          <span className="h-1 w-24 rounded-full bg-[#1B897E]/80" />
          <span className="h-1 w-14 rounded-full bg-[#1B897E]/55" />
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-12 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="font-display text-xl font-extrabold tracking-[0.06em] text-white inline-flex items-center gap-1.5"
            >
              <span>CARSBERG</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#1B897E]" aria-hidden="true" />
            </Link>
            <p className="text-sm leading-relaxed text-[#9BA3B0] max-w-xs">
              {studioData.tagline}
            </p>

            {/* Business Hours */}
            <div className="pt-2 space-y-1.5 text-xs">
              <div className="font-semibold text-[#F2F4F7]">Studio Hours</div>
              {studioData.hours.map((row) => (
                <div key={row.days} className="flex justify-between max-w-[260px] gap-4">
                  <span>{row.days}</span>
                  <span className="font-mono-num text-[#D1D5DB]">{row.time}</span>
                </div>
              ))}
            </div>

            {/* Social Icons */}
            <div className="pt-3 flex items-center gap-2.5">
              <a
                href={studioData.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CARSBERG on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-white/[0.1] bg-[#121716] text-[#D1D5DB] hover:border-[#1B897E] hover:text-white transition-colors"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={studioData.socials.googleReviews}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CARSBERG Google Reviews"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#EDB635]/35 bg-[#121716] px-3 text-xs font-medium text-[#EDB635] hover:border-[#EDB635] transition-colors"
              >
                <Star className="h-3.5 w-3.5 fill-[#EDB635]" aria-hidden="true" />
                <span>5.0 Google</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-display text-sm font-bold text-[#F2F4F7]">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Categories */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-display text-sm font-bold text-[#F2F4F7]">Detailing Services</h3>
            <ul className="space-y-2.5 text-sm">
              {SERVICE_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/services?category=${encodeURIComponent(category)}`}
                    className="hover:text-white transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-display text-sm font-bold text-[#F2F4F7]">Visit Our Studio</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#1B897E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="text-[#D1D5DB]">{studioData.contact.addressLine1}</div>
                  <div>{studioData.contact.addressLine2}</div>
                  <a
                    href={studioData.contact.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8CB7AE] hover:text-white transition-colors"
                  >
                    <span>Get Directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
              {studioData.contact.phoneContacts.map((contact) => (
                <li key={contact.href}>
                  <a
                    href={contact.href}
                    className="flex items-start gap-2.5 hover:text-white transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#9BA3B0] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="flex flex-col leading-snug">
                      <span className="font-mono-num text-[#D1D5DB]">{contact.display}</span>
                      <span className="text-[11px] text-[#9BA3B0]">{contact.name}</span>
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                  <span>WhatsApp Studio Desk</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${studioData.contact.email}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#9BA3B0] shrink-0" aria-hidden="true" />
                  <span>{studioData.contact.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BA3B0]">
          <p>
            © {new Date().getFullYear()} CARSBERG – The Car Detailing Studio, Mysuru. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/faq" className="hover:text-white transition-colors">
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
