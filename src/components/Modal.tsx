import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  width?: string;
}

export function Modal({ title, onClose, children, width = 'max-w-md' }: ModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2420]/40 backdrop-blur-[2px] fade-scale"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${width} bg-paper rounded-2xl border border-line shadow-[0_20px_60px_-15px_rgba(25,40,83,0.35)] fade-scale`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="font-display font-semibold text-2xl text-ink">{title}</h2>
          <button
            onClick={onClose}
            className="text-ink-soft hover:text-ink transition-colors rounded-full p-1 hover:bg-cream-dim"
            aria-label="Close"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
