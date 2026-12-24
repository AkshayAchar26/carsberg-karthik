import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/src/components/layout/Header';
import { Footer } from '@/src/components/layout/Footer';
import { StudioChatbot } from '@/src/components/layout/StudioChatbot';
import { CarStage3D } from '@/src/components/cockpit/CarStage3D';
import { CockpitDashboard } from '@/src/components/cockpit/CockpitDashboard';
import { CarRoadTrack } from '@/src/components/cockpit/CarRoadTrack';
import { CarSidePillars } from '@/src/components/cockpit/CarSidePillars';
import { QuoteEnquiryModal } from '@/src/components/shared/QuoteEnquiryModal';
import { CallPickerModal } from '@/src/components/shared/CallPickerModal';
import { PageTransition } from '@/src/components/shared/MotionPrimitives';
import { useCockpit } from '@/src/context/CockpitContext';
import { cn } from '@/src/lib/utils';

export function MainLayout() {
  const location = useLocation();
  const { setActiveChapter } = useCockpit();
  const isHome = location.pathname === '/';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.search]);

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col text-[#F2F4F7] lg:pb-[74px]',
        isHome ? 'bg-transparent' : 'bg-[#0B0D10]'
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-[8px] focus:bg-[#1B897E] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* True viewport-fixed 3D WebGL Car Stage on Home (zero ancestor transform traps) */}
      {isHome && <CarStage3D onChapterChange={setActiveChapter} />}

      <CarSidePillars />
      {!isHome && <CarRoadTrack />}

      <Header />

      <main id="main-content" className="relative z-10 flex-1">
        <PageTransition routeKey={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
      <StudioChatbot />
      <CockpitDashboard />
      <QuoteEnquiryModal />
      <CallPickerModal />
    </div>
  );
}
