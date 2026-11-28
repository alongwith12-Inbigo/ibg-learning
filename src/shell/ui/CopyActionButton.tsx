import React from 'react';
import { Check, ClipboardCopy } from 'lucide-react';

interface CopyActionButtonProps {
  copied: boolean;
  label: string;
  copiedLabel: string;
  onClick: () => void;
  accentColor?: string;
}

export const CopyActionButton: React.FC<CopyActionButtonProps> = ({
  copied,
  label,
  copiedLabel,
  onClick,
  accentColor = '#1E3A5F',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: accentColor }}
      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{copiedLabel}</span>
        </>
      ) : (
        <>
          <ClipboardCopy className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </>
      )}
    </button>
  );
};
