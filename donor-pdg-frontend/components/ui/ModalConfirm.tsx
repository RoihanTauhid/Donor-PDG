import React from "react";

interface ModalConfirmProps {
  isOpen: boolean;
  title: string;
  message?: string;
  subtitle?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ModalConfirm({ isOpen, title, subtitle, onConfirm, onCancel }: ModalConfirmProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6 sm:p-8 text-center">
        <h3 className="text-lg font-bold text-grey-dark mb-2">{title}</h3>
        {subtitle && <p className="text-xs text-grey-medium mb-6">{subtitle}</p>}
        {!subtitle && <div className="mb-6"></div>}
        
        <div className="flex justify-center gap-3 mt-2">
          <button 
            onClick={onConfirm}
            className="flex-1 sm:flex-none rounded bg-[#00E500] hover:bg-[#00CC00] text-white px-6 sm:px-8 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
          >
            Ya
          </button>
          <button 
            onClick={onCancel}
            className="flex-1 sm:flex-none rounded bg-primary hover:bg-primary/90 text-white px-6 sm:px-8 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
          >
            Tidak
          </button>
        </div>
      </div>
    </div>
  );
}
