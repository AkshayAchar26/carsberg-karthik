import React, { createContext, useCallback, useContext, useState } from 'react';

interface CallModalContextValue {
  open: boolean;
  openCallModal: () => void;
  closeCallModal: () => void;
}

const CallModalContext = createContext<CallModalContextValue | null>(null);

export function CallModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  const openCallModal = useCallback(() => setOpen(true), []);
  const closeCallModal = useCallback(() => setOpen(false), []);

  return (
    <CallModalContext.Provider value={{ open, openCallModal, closeCallModal }}>
      {children}
    </CallModalContext.Provider>
  );
}

export function useCallModal() {
  const ctx = useContext(CallModalContext);
  if (!ctx) {
    throw new Error('useCallModal must be used within CallModalProvider');
  }
  return ctx;
}
