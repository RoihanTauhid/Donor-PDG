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
      <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-8 text-center">
        <h3 className="text-lg font-bold text-grey-dark mb-2">{title}</h3>
        {subtitle && <p className="text-xs text-grey-medium mb-6">{subtitle}</p>}
        {!subtitle && <div className="mb-6"></div>}
        
        <div className="flex justify-center space-x-4 mt-2">
          <button 
            onClick={onConfirm}
            className="rounded bg-[#00E500] hover:bg-[#00CC00] text-white px-8 py-2 text-sm font-semibold transition-colors"
          >
            Ya
          </button>
          <button 
            onClick={onCancel}
            className="rounded bg-primary hover:bg-primary/90 text-white px-8 py-2 text-sm font-semibold transition-colors"
          >
            Tidak
          </button>
        </div>
      </div>
    </div>
  );
}
