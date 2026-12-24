import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { MotionConfig } from 'motion/react';
import { carsbergAntdTheme } from '@/src/lib/antdTheme';
import { QuoteModalProvider } from '@/src/context/QuoteModalContext';
import { CallModalProvider } from '@/src/context/CallModalContext';
import { CockpitProvider } from '@/src/context/CockpitContext';
import { CarEntrySequence } from '@/src/components/cockpit/CarEntrySequence';
import { MainLayout } from '@/src/components/layout/MainLayout';
import { HomePage } from '@/src/pages/HomePage';
import { ServicesPage } from '@/src/pages/ServicesPage';
import { ServiceDetailPage } from '@/src/pages/ServiceDetailPage';
import { AboutPage } from '@/src/pages/AboutPage';
import { GalleryPage } from '@/src/pages/GalleryPage';
import { ProductsPage } from '@/src/pages/ProductsPage';
import { OffersPage } from '@/src/pages/OffersPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { FaqPage } from '@/src/pages/FaqPage';
import { PrivacyPolicyPage } from '@/src/pages/PrivacyPolicyPage';
import { TermsPage } from '@/src/pages/TermsPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';

export default function App() {
  return (
    <ConfigProvider theme={carsbergAntdTheme}>
      <MotionConfig reducedMotion="user">
        <CockpitProvider>
          <CallModalProvider>
            <QuoteModalProvider>
              <BrowserRouter basename={import.meta.env.BASE_URL}>
                <CarEntrySequence />
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/services/:slug" element={<ServiceDetailPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/offers" element={<OffersPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </QuoteModalProvider>
          </CallModalProvider>
        </CockpitProvider>
      </MotionConfig>
    </ConfigProvider>
  );
}
