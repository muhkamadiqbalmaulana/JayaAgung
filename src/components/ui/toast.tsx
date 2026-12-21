"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

type Ctx = { show: (pesan: string) => void };
const ToastCtx = createContext<Ctx>({ show: () => {} });

export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [pesan, setPesan] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((p: string) => {
    setPesan(p);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPesan(null), 4000);
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 md:bottom-8"
      >
        {pesan && (
          <div className="pointer-events-auto max-w-sm rounded-xl bg-brand-dark px-4 py-3 text-sm font-medium text-white shadow-sheet">
            {pesan}
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}
