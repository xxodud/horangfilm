import React from 'react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-7 left-1/2 -translate-x-1/2 z-[120] bg-ink-charcoal text-white px-6 py-3.5 rounded-full text-xs sm:text-sm font-medium shadow-2xl border border-amber-horang/60 transition-all duration-300 max-w-[92vw] text-center ${
        message
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-24 opacity-0 pointer-events-none'
      }`}
    >
      {message ?? ''}
    </div>
  );
};
