import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Drawer, Tooltip } from 'antd';
import { Menu, Phone, X, MapPin, Clock, Power } from 'lucide-react';
import { motion } from 'motion/react';
import studioData from '@/src/data/studio.json';
import { useCockpit } from '@/src/context/CockpitContext';
import { useCallModal } from '@/src/context/CallModalContext';
import { BookButton } from '@/src/components/shared/BookButton';
import { Button } from '@/src/components/ui/button';
import { assetUrl } from '@/src/lib/assetUrl';
import { cn } from '@/src/lib/utils';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Products', to: '/products' },
  { label: 'Offers', to: '/offers' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const location = useLocation();
  const { replayCarEntry } = useCockpit();
  const { openCallModal } = useCallModal();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full bg-[#0B0D10] transition-shadow duration-200 border-b',
        scrolled
          ? 'border-white/[0.12] shadow-[0_8px_28px_rgba(0,0,0,0.55)]'
          : 'border-white/[0.08]'
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-extrabold tracking-[0.06em] text-white whitespace-nowrap shrink-0 flex items-center gap-2 hover:opacity-90 transition-opacity"
          aria-label="CARSBERG Home"
        >
          <img
            src={assetUrl('/assets/carsberg-logo-mark.png')}
            alt=""
            className="h-8 w-auto object-contain shrink-0 brightness-125"
          />
          <span>CARSBERG</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150',
                  active ? 'text-[#E68D33]' : 'text-[#9BA3B0] hover:text-white'
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#1B897E] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Call Now icon + Primary Book via WhatsApp CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Tooltip title="Call studio (choose founder)" placement="bottom">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={openCallModal}
              aria-label={`Call Now at ${studioData.contact.phoneDisplay}`}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Tooltip>

          <BookButton label="Book via WhatsApp" size="sm" className="h-10 px-4" />
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={openCallModal}
            aria-label={`Call Now at ${studioData.contact.phoneDisplay}`}
          >
            <Phone className="h-4 w-4 text-[#F2F4F7]" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Subtle Automotive Interior Ambient LED Fiber Strip */}
      <div className="ambient-led-line h-[1.5px] w-full opacity-75" aria-hidden="true" />

      {/* Ant Design Mobile Navigation Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement="right"
        size="default"
        styles={{ wrapper: { maxWidth: 320, width: '86vw' }, body: { padding: '20px 20px 28px' } }}
        closeIcon={<X className="h-5 w-5 text-[#9BA3B0]" />}
        title={
          <span className="font-display text-lg font-extrabold tracking-[0.06em] text-white flex items-center gap-2">
            <img
              src="/assets/carsberg-logo-mark.png"
              alt=""
              className="h-7 w-auto object-contain shrink-0 brightness-125"
            />
            CARSBERG
          </span>
        }
      >
        <div className="flex h-full flex-col justify-between gap-8">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    'flex items-center justify-between rounded-[8px] px-3.5 py-3 text-base font-medium transition-colors',
                    active
                      ? 'bg-[#1B897E]/15 text-[#E68D33]'
                      : 'text-[#9BA3B0] hover:bg-white/[0.05] hover:text-white'
                  )}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#1B897E]" aria-hidden="true" />}
                </Link>
              );
            })}
            <Link
              to="/faq"
              onClick={() => setDrawerOpen(false)}
              className={cn(
                'flex items-center justify-between rounded-[8px] px-3.5 py-3 text-base font-medium transition-colors',
                isActive('/faq')
                  ? 'bg-[#1B897E]/15 text-[#E68D33]'
                  : 'text-[#9BA3B0] hover:bg-white/[0.05] hover:text-white'
              )}
            >
              FAQ
            </Link>
          </nav>

          <div className="space-y-4 border-t border-white/[0.08] pt-5">
            <div className="space-y-2 text-xs text-[#9BA3B0]">
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#1B897E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Sriramapura, Extension, Mysuru</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="h-3.5 w-3.5 text-[#EDB635] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Mon–Sat: 09:30 AM – 08:00 PM</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <BookButton label="Book via WhatsApp" fullWidth />
              <div className="space-y-2">
                {studioData.contact.phoneContacts.map((contact) => (
                  <Button key={contact.href} asChild variant="outline" className="w-full justify-start">
                    <a href={contact.href}>
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {contact.name} · <span className="font-mono-num">{contact.display}</span>
                      </span>
                    </a>
                  </Button>
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setDrawerOpen(false);
                  replayCarEntry();
                }}
              >
                <Power className="h-4 w-4 text-[#1B897E]" aria-hidden="true" />
                Replay Cabin Entry
              </Button>
            </div>
          </div>
        </div>
      </Drawer>
    </header>
  );
}
