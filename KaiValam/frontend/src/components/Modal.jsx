import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback when clicking backdrop outside card
  const handleBackdropClick = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onClose?.();
    }
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={() => onClose?.()}
      onClick={handleBackdropClick}
      aria-labelledby="modal-heading"
      className={`w-full ${maxWidth} rounded-2xl shadow-2xl bg-[#FFF8EB] text-[#252525] border border-[#245B45]/15`}
    >
      <div className="flex flex-col max-h-[88dvh]">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#245B45]/10 bg-white/80 rounded-t-2xl">
          <div>
            <h1 id="modal-heading" className="text-lg font-bold text-[#252525]">
              {title}
            </h1>
            {subtitle && <p className="text-xs text-[#252525]/65 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#252525]/60 hover:text-[#252525] hover:bg-[#245B45]/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto thin-scroll">{children}</div>
      </div>
    </dialog>
  );
}
