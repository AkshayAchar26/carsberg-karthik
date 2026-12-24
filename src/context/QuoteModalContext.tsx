import React, { createContext, useCallback, useContext, useState } from 'react';

interface QuoteModalState {
  open: boolean;
  serviceName?: string;
  vehicleSize?: string;
}

interface QuoteModalContextValue {
  state: QuoteModalState;
  openQuoteModal: (options?: { serviceName?: string; vehicleSize?: string }) => void;
  closeQuoteModal: () => void;
}

const QuoteModalContext = createContext<QuoteModalContextValue | null>(null);

export function QuoteModalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<QuoteModalState>({ open: false });

  const openQuoteModal = useCallback(
    (options?: { serviceName?: string; vehicleSize?: string }) => {
      setState({
        open: true,
        serviceName: options?.serviceName,
        vehicleSize: options?.vehicleSize,
      });
    },
    []
  );

  const closeQuoteModal = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <QuoteModalContext.Provider value={{ state, openQuoteModal, closeQuoteModal }}>
      {children}
    </QuoteModalContext.Provider>
  );
}

export function useQuoteModal() {
  const ctx = useContext(QuoteModalContext);
  if (!ctx) {
    throw new Error('useQuoteModal must be used within QuoteModalProvider');
  }
  return ctx;
}
